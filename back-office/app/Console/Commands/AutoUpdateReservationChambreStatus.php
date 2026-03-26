<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\{Reservation, Notification};
use App\Events\RealTimeNotification;
use Carbon\Carbon;
use Illuminate\Support\Facades\{Log, DB};

class AutoUpdateReservationChambreStatus extends Command
{
    protected $signature = 'reservations:auto-update-status';
    protected $description = 'Mise à jour automatique des statuts de réservation (confirmée → check-in → check-out)';

    public function handle()
    {
        $this->info('🔄 Démarrage de la mise à jour automatique des réservations...');

        $checkInCount = $this->handleCheckIns();
        $checkOutCount = $this->handleCheckOuts();

        $this->info("✅ Terminé : {$checkInCount} check-ins, {$checkOutCount} check-outs");
        
        return Command::SUCCESS;
    }

    /**
     * Gérer les check-ins automatiques (confirmée → check-in)
     */
    private function handleCheckIns(): int
    {
        $today = Carbon::today();
        $now = Carbon::now();

        $this->line("📅 Date actuelle : " . $now->format('d/m/Y H:i'));

        // Réservations confirmées dont la date de début est aujourd'hui
        $reservations = Reservation::with(['chambre.hotel', 'client'])
            ->where('statut', 'confirmée')
            ->where('date_debut', $today->toDateString())
            ->get();

        $this->info("🔍 Réservations confirmées pour aujourd'hui : {$reservations->count()}");

        $count = 0;
        foreach ($reservations as $reservation) {
            try {
                $hotel = $reservation->chambre->hotel;
                $checkInTime = Carbon::parse($hotel->check_in_time ?? '14:00');
                
                // Créer un datetime avec la date d'aujourd'hui et l'heure de check-in
                $checkInDateTime = $today->copy()->setTimeFrom($checkInTime);

                $this->line("  Réservation #{$reservation->reservation_id} - Check-in prévu à {$checkInDateTime->format('H:i')}");

                // Si l'heure actuelle >= heure de check-in
                if ($now->greaterThanOrEqualTo($checkInDateTime)) {
                    DB::transaction(function () use ($reservation, &$count) {
                        // Mettre à jour le statut
                        $reservation->update([
                            'statut' => 'check-in',
                            'date_checkin' => now()
                        ]);

                        // Mettre à jour la chambre
                        $reservation->chambre->update(['statut' => 'occupee']);

                        // Envoyer notification à l'hôtelier
                        $this->notifyHotelCheckIn($reservation);

                        $count++;
                        $this->line("    ✅ Check-in effectué : {$reservation->reference}");
                    });
                } else {
                    $this->line("    ⏳ Trop tôt (attend {$checkInDateTime->format('H:i')})");
                }
            } catch (\Exception $e) {
                $this->error("    ❌ Erreur réservation #{$reservation->reservation_id} : {$e->getMessage()}");
                Log::error("Erreur auto check-in", [
                    'reservation_id' => $reservation->reservation_id,
                    'error' => $e->getMessage()
                ]);
            }
        }

        return $count;
    }

    /**
     * Gérer les check-outs automatiques (check-in → check-out)
     */
    private function handleCheckOuts(): int
    {
        $today = Carbon::today();
        $now = Carbon::now();

        // Réservations en check-in dont la date de fin est aujourd'hui
        $reservations = Reservation::with(['chambre.hotel', 'client'])
            ->where('statut', 'check-in')
            ->where('date_fin', $today->toDateString())
            ->get();

        $this->info("🔍 Réservations en check-in avec départ aujourd'hui : {$reservations->count()}");

        $count = 0;
        foreach ($reservations as $reservation) {
            try {
                $hotel = $reservation->chambre->hotel;
                $checkOutTime = Carbon::parse($hotel->check_out_time );
                
                // Créer un datetime avec la date d'aujourd'hui et l'heure de check-out
                $checkOutDateTime = $today->copy()->setTimeFrom($checkOutTime);

                $this->line("  Réservation #{$reservation->reservation_id} - Check-out prévu à {$checkOutDateTime->format('H:i')}");

                // Si l'heure actuelle >= heure de check-out
                if ($now->greaterThanOrEqualTo($checkOutDateTime)) {
                    DB::transaction(function () use ($reservation, &$count) {
                        // Mettre à jour le statut
                        $reservation->update([
                            'statut' => 'check-out',
                            'date_checkout' => now()
                        ]);

                        // Mettre à jour la chambre
                        $reservation->chambre->update(['statut' => 'nettoyage']);

                        // Envoyer notification à l'hôtelier
                        $this->notifyHotelCheckOut($reservation);

                        $count++;
                        $this->line("    ✅ Check-out effectué : {$reservation->reference}");
                    });
                } else {
                    $this->line("    ⏳ Trop tôt (attend {$checkOutDateTime->format('H:i')})");
                }
            } catch (\Exception $e) {
                $this->error("    ❌ Erreur réservation #{$reservation->reservation_id} : {$e->getMessage()}");
                Log::error("Erreur auto check-out", [
                    'reservation_id' => $reservation->reservation_id,
                    'error' => $e->getMessage()
                ]);
            }
        }

        return $count;
    }

    /**
     * Notifier l'hôtelier du check-in automatique
     */
    private function notifyHotelCheckIn(Reservation $reservation): void
    {
        $hotel = $reservation->chambre->hotel;
        $client = $reservation->client;

        $notification = Notification::create([
            'idUtilisateur' => $hotel->idUtilisateur,
            'type' => 'auto_checkin',
            'status' => 'sent',
            'titre' => "✅ Check-in automatique : {$reservation->reference}",
            'message' => "{$client->prenom} {$client->nom} a été enregistré(e) en check-in pour la chambre {$reservation->chambre->numero_chambre}.",
            'data' => [
                'reservation_id' => $reservation->reservation_id,
                'client_name' => "{$client->prenom} {$client->nom}",
                'chambre' => $reservation->chambre->numero_chambre,
                'check_in_time' => now()->format('H:i'),
                'action_url' => "/hotel/reservations/{$reservation->reservation_id}",
            ],
            'notifiable_type' => Reservation::class,
            'notifiable_id' => $reservation->reservation_id,
        ]);

        // Broadcast temps réel
        $unreadCount = Notification::where('idUtilisateur', $hotel->idUtilisateur)
            ->whereNull('read_at')
            ->count();

        broadcast(new RealTimeNotification(
            $notification->toArray(),
            $hotel->idUtilisateur,
            $unreadCount,
            'hotel'
        ))->toOthers();
    }

    /**
     * Notifier l'hôtelier du check-out automatique
     */
    private function notifyHotelCheckOut(Reservation $reservation): void
    {
        $hotel = $reservation->chambre->hotel;
        $client = $reservation->client;

        $notification = Notification::create([
            'idUtilisateur' => $hotel->idUtilisateur,
            'type' => 'auto_checkout',
            'status' => 'sent',
            'titre' => "🔔 Check-out automatique : {$reservation->reference}",
            'message' => "{$client->prenom} {$client->nom} a été enregistré(e) en check-out. La chambre {$reservation->chambre->numero_chambre} est en cours de nettoyage.",
            'data' => [
                'reservation_id' => $reservation->reservation_id,
                'client_name' => "{$client->prenom} {$client->nom}",
                'chambre' => $reservation->chambre->numero_chambre,
                'check_out_time' => now()->format('H:i'),
                'action_url' => "/hotel/reservations/{$reservation->reservation_id}",
            ],
            'notifiable_type' => Reservation::class,
            'notifiable_id' => $reservation->reservation_id,
        ]);

        // Broadcast temps réel
        $unreadCount = Notification::where('idUtilisateur', $hotel->idUtilisateur)
            ->whereNull('read_at')
            ->count();

        broadcast(new RealTimeNotification(
            $notification->toArray(),
            $hotel->idUtilisateur,
            $unreadCount,
            'hotel'
        ))->toOthers();
    }
}
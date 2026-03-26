<?php

namespace App\Services\Notification;

use App\Models\{Reservation, Notification};
use App\Events\RealTimeNotification;
use App\Mail\ReservationReminder;
use Illuminate\Support\Facades\Mail;
use Carbon\Carbon;

class ReservationReminderService
{

    public function __construct(
            private readonly SmsService $smsService  
    ) {}
    /**
     * Envoyer une relance (notification + email)
     */
    public function sendReminder(Reservation $reservation, int $daysBeforeCheckIn): void
    {
        // 1️⃣ Notification à l'hôtelier
        $this->notifyHotel($reservation, $daysBeforeCheckIn);

        // 2️⃣ Email au client
        $this->emailClient($reservation, $daysBeforeCheckIn);

        // 3️⃣ ✅ SMS au client
        //$this->smsClient($reservation, $daysBeforeCheckIn);
    }

    /**
     * 🏨 Notification interne pour l'hôtelier
     */
    private function notifyHotel(Reservation $reservation, int $days): void
    {
        $hotel = $reservation->chambre->hotel;
        $client = $reservation->client;

        $message = match($days) {
            3 => "La réservation {$reservation->reference} de {$client->prenom} {$client->nom} commence dans 3 jours. Préparez la chambre {$reservation->chambre->numero_chambre}.",
            2 => "Rappel : La réservation {$reservation->reference} arrive après-demain (chambre {$reservation->chambre->numero_chambre}).",
            1 => "⚠️ Arrivée demain : {$client->prenom} {$client->nom} pour la chambre {$reservation->chambre->numero_chambre} (réservation {$reservation->reference}).",
            default => "Rappel de réservation à J-{$days}."
        };

        $notification = Notification::create([
            'idUtilisateur' => $hotel->idUtilisateur,
            'type' => 'reservation_reminder',
            'status' => 'sent',
            'titre' => "🔔 Arrivée J-{$days} : {$reservation->reference}",
            'message' => $message,
            'data' => [
                'reservation_id' => $reservation->reservation_id,
                'check_in_date' => $reservation->date_debut->format('d/m/Y'),
                'check_in_time' => $hotel->check_in_time ?? '14:00',
                'days_before' => $days,
                'client_name' => "{$client->prenom} {$client->nom}",
                'chambre' => $reservation->chambre->numero_chambre,
                'action_url' => "/hotel/reservations/{$reservation->reservation_id}",
            ],
            'notifiable_type' => Reservation::class,
            'notifiable_id' => $reservation->reservation_id,
        ]);

        // 📡 Broadcast temps réel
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
     * 📧 Email au client
     */
    private function emailClient(Reservation $reservation, int $days): void
    {
        $client = $reservation->client;
        $hotel = $reservation->chambre->hotel;

        if (!$client->email) {
            \Log::warning("Client sans email pour relance", [
                'reservation_id' => $reservation->reservation_id,
                'client_id' => $client->client_id
            ]);
            return;
        }

        try {
            Mail::to($client->email)->send(
                new ReservationReminder($reservation, $days)
            );
            \Log::info("Email de relance envoyé (non envoyé)", [
                'reservation_id' => $reservation->reservation_id,
                'client_email' => $client->email,
                'days_before' => $days
            ]);
        } catch (\Exception $e) {
            \Log::error("Erreur envoi email relance", [
                'reservation_id' => $reservation->reservation_id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

     /**
     * 📱 SMS au client à devlopper 
     */
   /* private function smsClient(Reservation $reservation, int $days): void
    {
        $client = $reservation->client;

        // Vérifier si le client a un numéro de téléphone
        $phone = $client->telephone ?? null;

        if (!$phone) {
            \Log::info("Client sans téléphone pour SMS de relance", [
                'reservation_id' => $reservation->reservation_id,
                'client_id' => $client->client_id
            ]);
            return;
        }

        // Formater le numéro au format international
        $formattedPhone = SmsService::formatMoroccanPhone($phone);

        if (!$formattedPhone) {
            \Log::warning("Numéro de téléphone invalide", [
                'reservation_id' => $reservation->reservation_id,
                'phone' => $phone
            ]);
            return;
        }

        // Générer le message SMS
        $message = SmsTemplates::reservationReminder($reservation, $days);

        // Envoyer le SMS
        try {
            $success = $this->smsService->send($formattedPhone, $message);

            if ($success) {
                \Log::info("SMS de relance envoyé", [
                    'reservation_id' => $reservation->reservation_id,
                    'phone' => $formattedPhone,
                    'days_before' => $days
                ]);
            }
        } catch (\Exception $e) {
            \Log::error("Erreur envoi SMS relance", [
                'reservation_id' => $reservation->reservation_id,
                'phone' => $formattedPhone,
                'error' => $e->getMessage()
            ]);
            // Ne pas throw pour ne pas bloquer les autres notifications
        }
    }*/
}
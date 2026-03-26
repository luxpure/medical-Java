<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Reservation;
use App\Services\Notification\ReservationReminderService;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class SendReservationReminders extends Command
{
    protected $signature = 'reservations:send-reminders';
    protected $description = 'Envoyer des relances J-3, J-2, J-1 avant check-in';

    public function __construct(
        private readonly ReservationReminderService $reminderService
    ) {
        parent::__construct();
    }

    public function handle()
    {
        $this->info('🔔 Démarrage des relances de réservations...');

        $today = Carbon::today();
        
        // ✅ UNIQUEMENT J-1
        $reminderDays = [1];
        $totalSent = 0;

        foreach ($reminderDays as $days) {
            $targetDate = $today->copy()->addDays($days);
            
            $reservations = Reservation::with(['client', 'chambre.hotel'])
                ->where('date_debut', $targetDate->toDateString())
                ->whereIn('statut', ['confirmée'])
                ->get();

            $this->info("📅 J-{$days} ({$targetDate->format('d/m/Y')}) : {$reservations->count()} réservations trouvées");

            foreach ($reservations as $reservation) {
                try {
                    $this->reminderService->sendReminder($reservation, $days);
                    $totalSent++;
                    $this->line("  ✅ Rappel envoyé pour réservation #{$reservation->reservation_id}");
                } catch (\Exception $e) {
                    $this->error("  ❌ Erreur réservation #{$reservation->reservation_id}: {$e->getMessage()}");
                    Log::error("Erreur relance réservation", [
                        'reservation_id' => $reservation->reservation_id,
                        'error' => $e->getMessage()
                    ]);
                }
            }
        }

        $this->info("✅ Terminé : {$totalSent} relances envoyées");
        
        return Command::SUCCESS;
    }
}
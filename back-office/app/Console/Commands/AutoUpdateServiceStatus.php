<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\ReservationService;
use App\Services\Hotel\ServiceNotificationService;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class AutoUpdateServiceStatus extends Command
{
    protected $signature = 'services:auto-update';
    protected $description = 'Mise à jour automatique des statuts des services (confirmed → in_progress → completed)';

    public function __construct(
        private readonly ServiceNotificationService $notificationService
    ) {
        parent::__construct();
    }

    public function handle()
    {
        $this->info('🚀 Démarrage de la mise à jour automatique des services...');

        $startedCount = $this->startPendingServices();
        $completedCount = $this->completePendingServices();

        $this->info("✅ Terminé : {$startedCount} démarrés, {$completedCount} complétés");
        
        return Command::SUCCESS;
    }

    /**
     * Démarrer les services confirmés dont l'heure est arrivée
     */
    private function startPendingServices(): int
    {
        $now = Carbon::now();
        
        $services = ReservationService::with(['service', 'reservation.client'])
            ->where('status', 'confirmed')
            ->where('service_date', $now->toDateString())
            ->whereTime('service_time', '<=', $now->toTimeString())
            ->get();

        $count = 0;
        foreach ($services as $service) {
            try {
                DB::transaction(function () use ($service, &$count) {
                    $service->update([
                        'status' => 'in_progress',
                        'updated_at' => now()
                    ]);

                    // ✅ Envoyer notification
                    $this->notificationService->notifyServiceStarted($service);
                    
                    $count++;
                    $this->line("  → Service #{$service->id} démarré : {$service->service->name}");
                });
            } catch (\Exception $e) {
                Log::error("Erreur démarrage service #{$service->id}", ['error' => $e->getMessage()]);
            }
        }

        return $count;
    }

    /**
     * Terminer les services en cours dont la durée est écoulée
     */
    private function completePendingServices(): int
{
    $now = Carbon::now();
    
    $this->info("🕐 Vérification des services à terminer...");
    
    $services = ReservationService::with(['service', 'reservation.client'])
        ->where('status', 'in_progress')
        ->get();

    $this->info("🔍 Nombre de services en cours : " . $services->count());

    $count = 0;
    foreach ($services as $service) {
        try {
            // ✅ AJOUTER CES LOGS
            $startDateTime = Carbon::parse($service->service_date)->setTimeFromTimeString($service->service_time);
            $duration = $service->service->duration ?? 60;
            $endDateTime = $startDateTime->copy()->addMinutes($duration);

            $this->line("  Service #{$service->id}:");
            $this->line("    Début: {$startDateTime}");
            $this->line("    Durée: {$duration} min");
            $this->line("    Fin prévue: {$endDateTime}");
            $this->line("    Maintenant: {$now}");
            $this->line("    Doit terminer? " . ($now->greaterThanOrEqualTo($endDateTime) ? 'OUI' : 'NON'));

            if ($now->greaterThanOrEqualTo($endDateTime)) {
                DB::transaction(function () use ($service, &$count) {
                    $service->update([
                        'status' => 'completed',
                        'completed_at' => now()
                    ]);

                    $this->notificationService->notifyServiceCompleted($service);
                    
                    $count++;
                    $this->line("  ✅ Service #{$service->id} terminé : {$service->service->name}");
                });
            }
        } catch (\Exception $e) {
            $this->error("  ❌ Erreur service #{$service->id} : " . $e->getMessage());
            Log::error("Erreur complétion service #{$service->id}", ['error' => $e->getMessage()]);
        }
    }

    return $count;
}
}
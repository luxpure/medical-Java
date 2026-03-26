<?php

namespace App\Services\Hotel;

use App\Models\ReservationService;
use App\Events\ServiceStatusChanged;
use Illuminate\Support\Facades\Log;

class ServiceNotificationService
{
    /**
     * Notifier le démarrage d'un service
     */
    public function notifyServiceStarted(ReservationService $service): void
    {
        $clientName = $this->getClientName($service);
        $serviceName = $service->service->name ?? 'Service';
        $serviceTime = $service->service_time ;

        $notification = [
            'type' => 'service_started',
            'title' => '🟢 Service démarré',
            'message' => "Le service '{$serviceName}' pour {$clientName} a démarré à {$serviceTime}",
            'service_id' => $service->id,
            'service_name' => $serviceName,
            'client_name' => $clientName,
            'time' => $serviceTime,
            'reservation_id' => $service->reservation_id,
        ];

        // ✅ Broadcast en temps réel
        broadcast(new ServiceStatusChanged($notification))->toOthers();

        Log::info('Service démarré', $notification);
    }

    /**
     * Notifier la fin d'un service
     */
    public function notifyServiceCompleted(ReservationService $service): void
    {
        $clientName = $this->getClientName($service);
        $serviceName = $service->service->name ?? 'Service';

        $notification = [
            'type' => 'service_completed',
            'title' => '✅ Service terminé',
            'message' => "Le service '{$serviceName}' pour {$clientName} est terminé. Paiement en attente.",
            'service_id' => $service->id,
            'service_name' => $serviceName,
            'client_name' => $clientName,
            'reservation_id' => $service->reservation_id,
            'final_price' => $service->final_price,
        ];

        broadcast(new ServiceStatusChanged($notification))->toOthers();

        Log::info('Service terminé', $notification);
    }

    /**
     * Récupérer le nom du client
     */
    private function getClientName(ReservationService $service): string
    {
        if ($service->client_type === 'walk_in') {
            return $service->client_name ?? 'Client Walk-in';
        }

        if ($service->reservation && $service->reservation->client) {
            $client = $service->reservation->client;
            return trim("{$client->prenom} {$client->nom}");
        }

        return 'Client inconnu';
    }
}
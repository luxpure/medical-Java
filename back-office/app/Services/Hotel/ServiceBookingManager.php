<?php

namespace App\Services\Hotel;

use App\Models\HotelServices;
use App\Models\ReservationService;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class ServiceBookingManager
{
    public function __construct(
        protected ServiceAvailabilityManager $availabilityManager,
        protected ServicePricingCalculator $pricingCalculator
    ) {}

    /**
     * Créer une réservation de service complète
     */
    public function bookService(array $data)
    {
        return DB::transaction(function () use ($data) {
            $service = HotelServices::findOrFail($data['service_id']);

            // 1. Vérifier la disponibilité
            $this->validateAvailability($service, $data);

            // 2. Calculer le prix
            $pricing = $this->pricingCalculator->calculate($service, $data);

            // 3. Réserver le créneau
            if (isset($data['service_time'])) {
                $this->availabilityManager->reserveSlot(
                    $service->services_id,
                    $data['service_date'],
                    $data['service_time'],
                    $data['quantity'] ?? 1
                );
            }

            // 4. Déterminer le type de client
            $clientType = isset($data['reservation_id']) ? 'guest' : 'walk_in';

            // 5. Créer la réservation
            $reservationService = ReservationService::create([
                'reservation_id' => $data['reservation_id'] ?? null,
                'client_name' => $data['client_name'] ?? null,
                'client_email' => $data['client_email'] ?? null,
                'client_phone' => $data['client_phone'] ?? null,
                'client_type' => $clientType,
                'service_id' => $service->services_id,
                'quantity' => $data['quantity'] ?? 1,
                'unit_price' => $pricing['unit_price'],
                'total_price' => $pricing['total_price'],
                'discount_amount' => $pricing['discount_amount'],
                'tax_amount' => $pricing['tax_amount'],
                'final_price' => $pricing['final_price'],
                'service_date' => $data['service_date'],
                'service_time' => $data['service_time'] ?? null,
                'status' => 'pending',
                'payment_status' => 'unpaid',
                'special_requests' => $data['special_requests'] ?? null,
                'notes' => $data['notes'] ?? null,
            ]);

            return $reservationService->load('service', 'reservation');
        });
    }

    /**
     * Valider la disponibilité du service
     */
    protected function validateAvailability(HotelServices $service, array $data)
    {
        $date = Carbon::parse($data['service_date']);

        // 🔥 Vérifier que la date n'est pas dans le passé
        if ($date->lt(now()->startOfDay())) {
            throw new \Exception("La date doit être aujourd'hui ou dans le futur");
        }

        // Vérifier si le service est actif
        if (!$service->is_active) {
            throw new \Exception("Le service '{$service->name}' n'est pas disponible actuellement");
        }

        // Vérifier si le service est disponible ce jour
        if (!$service->isAvailableOnDate($date)) {
            throw new \Exception("Le service n'est pas disponible le {$date->format('d/m/Y')}");
        }

        // Si un créneau horaire est requis
        if (isset($data['service_time'])) {
            $quantity = $data['quantity'] ?? 1;
            $slot = $this->availabilityManager->getOrCreateAvailabilitySlot(
                $service->services_id,
                $data['service_date'],
                $data['service_time'],
                $service->max_quantity ?? 10
            );

            if (!$slot->isAvailable($quantity)) {
                throw new \Exception(
                    "Créneau complet. Disponible: {$slot->available}, Demandé: {$quantity}"
                );
            }
        }

        return true;
    }

    /**
     * Confirmer une réservation
     */
    public function confirmBooking($reservationServiceId, $staffId = null)
    {
        $reservationService = ReservationService::findOrFail($reservationServiceId);

        if ($reservationService->status !== 'pending') {
            throw new \Exception(
                "Seule une réservation en attente peut être confirmée (statut actuel: {$reservationService->status})"
            );
        }

        /*if (!$reservationService->staff_assigned) {
            throw new \Exception("Un personnel doit être assigné avant confirmation");
        }*/

        return $reservationService->confirm($staffId);
    }

    /**
     * start une réservation
     * 
     */
    public function startBooking($reservationServiceId, $staffId = null)
    {
        $reservationService = ReservationService::findOrFail($reservationServiceId);

        if ($reservationService->status !== 'confirmed') {
            throw new \Exception("Le service doit être confirmé avant démarrage");
        }

        return $reservationService->start($staffId);
    }

    /**
     * Annuler une réservation
     * 🔥 CORRIGÉ : Libère le créneau
     */
    public function cancelBooking($reservationServiceId, $reason = null, $staffId = null, $refund = false)
    {
        return DB::transaction(function () use ($reservationServiceId, $reason, $staffId, $refund) {
            $reservationService = ReservationService::findOrFail($reservationServiceId);

            if (!$reservationService->can_be_cancelled) {
                throw new \Exception("Cette réservation ne peut plus être annulée");
            }

            // 🔥 Libérer le créneau
            if ($reservationService->service_time) {
                $this->availabilityManager->releaseSlot(
                    $reservationService->service_id,
                    $reservationService->service_date,
                    $reservationService->service_time,
                    $reservationService->quantity
                );
            }

            return $reservationService->cancel($reason, $staffId, $refund);
        });
    }

    /**
     * Terminer un service
     */
    public function completeBooking($reservationServiceId, $staffId = null)
    {
        $reservationService = ReservationService::findOrFail($reservationServiceId);

        if ($reservationService->status !== 'in_progress') {
            throw new \Exception("Le service doit être en cours avant d'être terminé");
        }

        return $reservationService->complete($staffId);
    }

    /**
     * fermer un service
     */
    public function closeBooking($reservationServiceId)
    {
        $reservationService = ReservationService::findOrFail($reservationServiceId);

        return $reservationService->close();
    }

    /**
     * Vérifier les conflits de réservation
     */
    public function checkConflicts($serviceId, $date, $time, $quantity = 1)
    {
        $slot = ServiceAvailability::where('service_id', $serviceId)
            ->where('date', $date)
            ->where('time', $time)
            ->first();

        if (!$slot) {
            return ['has_conflict' => false, 'available' => null];
        }

        $hasConflict = !$slot->isAvailable($quantity);

        return [
            'has_conflict' => $hasConflict,
            'available' => $slot->available,
            'capacity' => $slot->capacity,
            'booked' => $slot->booked,
            'is_blocked' => $slot->is_blocked,
        ];
    }

   
}

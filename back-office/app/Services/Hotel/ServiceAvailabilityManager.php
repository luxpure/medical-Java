<?php

namespace App\Services\Hotel;

use App\Models\HotelServices;
use App\Models\ServiceAvailability;
use Carbon\Carbon;

class ServiceAvailabilityManager
{
    // 🔥 Supprimer la dépendance inutile
    public function __construct() {}

    /**
     * Obtenir les créneaux disponibles pour un service à une date
     */
    public function getBookableTimeSlots($serviceId, $date, ServicePricingCalculator $pricingCalculator = null)
    {
        $service = HotelServices::findOrFail($serviceId);
        $date = Carbon::parse($date);

        if (!$service->isAvailableOnDate($date)) {
            return [];
        }

        $availableHours = $service->available_hours;
        if (!$availableHours || !isset($availableHours['start']) || !isset($availableHours['end'])) {
            return [];
        }

        $slots = [];
        $start = Carbon::parse($date->format('Y-m-d') . ' ' . $availableHours['start']);
        $end = Carbon::parse($date->format('Y-m-d') . ' ' . $availableHours['end']);
        $interval = $service->duration ?? 30;

        $availabilities = ServiceAvailability::where('service_id', $serviceId)
            ->where('date', $date->format('Y-m-d'))
            ->get()
            ->keyBy('time');

        while ($start->lt($end)) {
            $timeSlot = $start->format('H:i:s');
            
            // 🔥 Ignorer les créneaux passés
            if ($date->isToday() && $start->lt(now())) {
                $start->addMinutes($interval);
                continue;
            }

            $slotData = $availabilities[$timeSlot] ?? null;
            $capacity = $service->max_quantity ?? 10;
            $booked = $slotData?->booked ?? 0;
            $isBlocked = $slotData?->is_blocked ?? false;
            $available = max(0, $capacity - $booked);

            if (!$isBlocked && $available > 0) {
                // 🔥 Calculer le prix seulement si nécessaire
                $price = $service->price;
                if ($pricingCalculator) {
                    $price = $pricingCalculator->calculate($service, [
                        'service_date' => $date->format('Y-m-d'),
                        'service_time' => $timeSlot,
                        'quantity' => 1,
                    ])['unit_price'];
                }

                $slots[] = [
                    'time' => $start->format('H:i'),
                    'time_slot' => $timeSlot,
                    'available' => $available,
                    'capacity' => $capacity,
                    'booked' => $booked,
                    'price' => $price,
                    'is_blocked' => $isBlocked,
                ];
            }

            $start->addMinutes($interval);
        }

        return $slots;
    }

    /**
     * Obtenir ou créer un créneau de disponibilité
     */
    public function getOrCreateAvailabilitySlot($serviceId, $date, $time, $capacity)
    {
        return ServiceAvailability::firstOrCreate(
            [
                'service_id' => $serviceId,
                'date' => $date,
                'time' => $time,
            ],
            [
                'capacity' => $capacity,
                'booked' => 0,
                'is_blocked' => false,
            ]
        );
    }

    /**
     * Réserver un créneau de disponibilité
     */
    public function reserveSlot($serviceId, $date, $time, $quantity)
    {
        $service = HotelServices::findOrFail($serviceId);
        $slot = $this->getOrCreateAvailabilitySlot(
            $serviceId,
            $date,
            $time,
            $service->max_quantity ?? 10
        );

        if (!$slot->isAvailable($quantity)) {
            throw new \Exception("Pas assez de places disponibles");
        }

        $slot->book($quantity);
        return $slot;
    }

    /**
     * 🔥 NOUVEAU : Libérer un créneau (annulation)
     */
    public function releaseSlot($serviceId, $date, $time, $quantity)
    {
        $slot = ServiceAvailability::where('service_id', $serviceId)
            ->where('date', $date)
            ->where('time', $time)
            ->first();

        if ($slot) {
            $slot->release($quantity);
        }

        return $slot;
    }

    /**
     * Générer les créneaux de disponibilité pour une période
     */
    public function generateAvailabilitySlots($serviceId, $startDate, $endDate)
    {
        $service = HotelServices::findOrFail($serviceId);
        $start = Carbon::parse($startDate);
        $end = Carbon::parse($endDate);

        $availableHours = $service->available_hours;
        if (!$availableHours || !isset($availableHours['start']) || !isset($availableHours['end'])) {
            throw new \Exception("Aucun horaire défini pour ce service");
        }

        $generatedCount = 0;
        $interval = $service->duration ?? 30;

        while ($start->lte($end)) {
            if ($service->isAvailableOnDate($start)) {
                $timeStart = Carbon::parse($start->format('Y-m-d') . ' ' . $availableHours['start']);
                $timeEnd = Carbon::parse($start->format('Y-m-d') . ' ' . $availableHours['end']);

                while ($timeStart->lt($timeEnd)) {
                    ServiceAvailability::firstOrCreate(
                        [
                            'service_id' => $serviceId,
                            'date' => $start->format('Y-m-d'),
                            'time' => $timeStart->format('H:i:s'),
                        ],
                        [
                            'capacity' => $service->max_quantity ?? 10,
                            'booked' => 0,
                            'is_blocked' => false,
                        ]
                    );

                    $generatedCount++;
                    $timeStart->addMinutes($interval);
                }
            }

            $start->addDay();
        }

        return $generatedCount;
    }
}
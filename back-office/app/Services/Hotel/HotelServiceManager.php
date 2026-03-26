<?php

namespace App\Services\Hotel;

use App\Models\HotelServices;
use App\Models\ReservationService;
use App\Models\ServiceAvailability;
use App\Models\ServicePricingRule;
use Carbon\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;

class HotelServiceManager
{
    /**
     * Créer un nouveau service
     */
    public function createService(array $data, $images = null)
    {
        return DB::transaction(function () use ($data, $images) {
            $imagePaths = [];            
            if ($images && is_array($images)) {
                foreach ($images as $image) {
                    // Stocker l'image
                    $path = $image->store('services', 'public');
                    $imagePaths[] = $path;
                }
                
                $data['images'] = $imagePaths;
            }
            // Création du service
            $service = HotelServices::create($data);

            return $service;
        });
    }

    /**
     * Mettre à jour un service
     */
    public function updateService($serviceId, array $data, $images = null)
    {
        return DB::transaction(function () use ($serviceId, $data, $images) {
            $service = HotelServices::findOrFail($serviceId);

            // ✅ Gérer keep_images si fourni
            $keepImages = [];
            if (isset($data['keep_images'])) {
                $keepImages = is_string($data['keep_images']) 
                    ? json_decode($data['keep_images'], true) 
                    : $data['keep_images'];
                unset($data['keep_images']); // Enlever de data
            }

            // Gestion des images
            if ($images && is_array($images) && count($images) > 0) {
                // ✅ Supprimer SEULEMENT les images non gardées
                if ($service->images && is_array($service->images)) {
                    foreach ($service->images as $oldImage) {
                        if (!in_array($oldImage, $keepImages)) {
                            Storage::disk('public')->delete($oldImage);
                        }
                    }
                }

                // Ajouter les nouvelles images
                $imagePaths = [];
                foreach ($images as $image) {
                    $path = $image->store('services', 'public');
                    $imagePaths[] = $path;
                }
                
                // ✅ Combiner images gardées + nouvelles
                $data['images'] = array_merge($keepImages, $imagePaths);
            } else if (!empty($keepImages)) {
                // ✅ Garder seulement les images existantes
                $data['images'] = $keepImages;
            }

            // Mise à jour
            $service->update($data);

            return $service->fresh();
        });
    }

    /**
     * Supprimer un service
     */
    public function deleteService($serviceId)
    {
        return DB::transaction(function () use ($serviceId) {
            $service = HotelServices::findOrFail($serviceId);

            // Vérifier s'il y a des réservations actives
            $activeBookings = ReservationService::where('service_id', $serviceId)
                ->whereIn('status', ['pending', 'confirmed'])
                ->count();

            if ($activeBookings > 0) {
                throw new \Exception(
                    "Impossible de supprimer ce service. Il y a {$activeBookings} réservation(s) active(s)."
                );
            }

            // Supprimer les images associées
            if ($service->images && is_array($service->images)) {
                foreach ($service->images as $image) {
                    Storage::disk('public')->delete($image);
                }
            }

            // Supprimer les disponibilités
            ServiceAvailability::where('service_id', $serviceId)->delete();

            // Supprimer les règles de tarification
            ServicePricingRule::where('service_id', $serviceId)->delete();

            // Supprimer le service
            $service->delete();

            return true;
        });
    }

    /**
     * Activer/Désactiver un service
     */
    public function toggleServiceStatus($serviceId)
    {
        $service = HotelServices::findOrFail($serviceId);
        $service->is_active = !$service->is_active;
        $service->save();

        return $service;
    }

    /**
     * Marquer un service comme populaire
     */
    public function toggleServicePopularity($serviceId)
    {
        $service = HotelServices::findOrFail($serviceId);
        $service->is_popular = !$service->is_popular;
        $service->save();

        return $service;
    }

    /**
     * Obtenir les services populaires
     */
    public function getPopularServices($hotelId = null, $limit = 10)
    {
        $query = HotelServices::withCount('reservationServices')
            ->active()
            ->orderBy('reservation_services_count', 'desc');

        if ($hotelId) {
            $query->where('hotel_id', $hotelId);
        }

        return $query->limit($limit)->get();
    }



    /**
     * Obtenir les créneaux disponibles pour un service à une date
     */
    public function getAvailableSlots($serviceId, $date)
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
        $interval = $service->duration ?? 30; // minutes

        while ($start->lt($end)) {
            $timeSlot = $start->format('H:i:s');

            $availability = ServiceAvailability::where('service_id', $serviceId)
                ->where('date', $date->format('Y-m-d'))
                ->where('time', $timeSlot)
                ->first();

            $capacity = $service->max_quantity;
            $booked = $availability ? $availability->booked : 0;
            $isBlocked = $availability ? $availability->is_blocked : false;
            $available = $capacity - $booked;

            if (!$isBlocked && $available > 0) {
                $price = $this->calculatePricing($service, [
                    'service_date' => $date->format('Y-m-d'),
                    'service_time' => $timeSlot,
                    'quantity' => 1,
                ])['unit_price'];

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

    protected function calculatePricing(HotelServices $service, array $data)
    {
        $quantity = $data['quantity'] ?? 1;
        $date = Carbon::parse($data['service_date']);
        $time = isset($data['service_time']) ? $data['service_time'] : null;

        // Prix de base
        $unitPrice = $service->price;

        // Calculer les jours d'avance
        $advanceDays = max(0, now()->diffInDays($date, false));

        // Appliquer les règles de tarification
        $appliedRules = [];
        $rules = ServicePricingRule::where('service_id', $service->services_id)
            ->where('is_active', true)
            ->orderBy('priority')
            ->get();

        foreach ($rules as $rule) {
            if ($rule->appliesTo($date, $time, $quantity, $advanceDays)) {
                $oldPrice = $unitPrice;
                $unitPrice = $rule->calculatePrice($unitPrice);
                $appliedRules[] = [
                    'rule_name' => $rule->rule_name,
                    'old_price' => $oldPrice,
                    'new_price' => $unitPrice,
                ];
            }
        }

        // Calculs
        $totalPrice = $unitPrice * $quantity;
        $discountAmount = $data['discount_amount'] ?? 0;
        $taxRate = $data['tax_rate'] ?? 0;
        $taxAmount = ($totalPrice - $discountAmount) * ($taxRate / 100);
        $finalPrice = $totalPrice - $discountAmount + $taxAmount;

        return [
            'unit_price' => round($unitPrice, 2),
            'total_price' => round($totalPrice, 2),
            'discount_amount' => round($discountAmount, 2),
            'tax_amount' => round($taxAmount, 2),
            'final_price' => round($finalPrice, 2),
            'applied_rules' => $appliedRules,
        ];
    }



     /**
     * Obtenir les statistiques d'un service
     */
    public function getServiceStatistics($serviceId, $startDate = null, $endDate = null)
    {
        $query = ReservationService::where('service_id', $serviceId);

        if ($startDate) {
            $query->where('service_date', '>=', $startDate);
        }
        if ($endDate) {
            $query->where('service_date', '<=', $endDate);
        }

        $bookings = $query->get();
        $activeBookings = $bookings->whereNotIn('status', ['cancelled']);

        return [
            'total_bookings' => $bookings->count(),
            'by_status' => [
                'pending' => $bookings->where('status', 'pending')->count(),
                'confirmed' => $bookings->where('status', 'confirmed')->count(),
                'completed' => $bookings->where('status', 'completed')->count(),
                'cancelled' => $bookings->where('status', 'cancelled')->count(),
                'in_progress' => $bookings->where('status', 'in_progress')->count(),
                'closed' => $bookings->where('status', 'closed')->count(),
            ],
            'revenue' => [
                'total' => $activeBookings->sum('final_price'),
                'paid' => $activeBookings->sum('paid_amount'),
                'pending' => $activeBookings->sum('final_price') - $activeBookings->sum('paid_amount'),
            ],
            'average_price' => $activeBookings->avg('final_price'),
            'total_quantity' => $activeBookings->sum('quantity'),
        ];
    }    

    
}
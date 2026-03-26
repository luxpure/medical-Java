<?php

namespace App\Services\Agence;

use App\Models\HotelServices;
use App\Models\ServiceCategory;
use Illuminate\Support\Facades\Cache;

class HotelServiceService
{
    private const CACHE_TTL = 3600; // 1h

    /**
     * Récupère les services d'un hôtel, paginés, et les catégorise
     */
    public function getServicesByHotel(
        int $hotelId,
        ?int $categoryId = null,
        bool $onlyActive = true,
        ?string $day = null,
        int $perPage = 6
    ) {
        $page = request('page', 1);
        $cacheKey = "hotel_services_full:{$hotelId}:" . md5(json_encode([$categoryId, $onlyActive, $day, $page]));

        return Cache::remember($cacheKey, self::CACHE_TTL, function () use ($hotelId, $categoryId, $onlyActive, $day, $perPage, $page) {

            // 🔹 Tous les services avec pagination
            $serviceQuery = HotelServices::with('category')->where('hotel_id', $hotelId);

            if ($onlyActive) {
                $serviceQuery->where('is_active', true);
            }

            if ($categoryId && $categoryId !== 0) {
                $serviceQuery->where('category_id', $categoryId);
            }

            if ($day) {
                $serviceQuery->whereJsonContains('available_days', strtolower($day));
            }

            $paginatedServices = $serviceQuery
                ->orderBy('is_popular', 'DESC')
                ->orderBy('name')
                ->paginate($perPage, ['*'], 'page', $page);

            // 🔹 Groupement par catégorie
            $allServices = HotelServices::with('category')
                ->where('hotel_id', $hotelId)
                ->when($onlyActive, fn($q) => $q->where('is_active', true))
                ->get();

            $categoriesGrouped = [];
            foreach ($allServices as $service) {
                if ($service->category) {
                    $catId = $service->category->id;
                    $categoriesGrouped[$catId]['id'] = $catId;
                    $categoriesGrouped[$catId]['name'] = $service->category->name;
                    $categoriesGrouped[$catId]['icon'] = $service->category->icon;
                    $categoriesGrouped[$catId]['services'][] = $service;
                }
            }

            return [
                'status' => 'success',
                'services' => $paginatedServices->items(),
                'categories' => array_values($categoriesGrouped),
                'pagination' => [
                    'current_page' => $paginatedServices->currentPage(),
                    'per_page' => $paginatedServices->perPage(),
                    'total' => $paginatedServices->total(),
                    'last_page' => $paginatedServices->lastPage(),
                    'has_more_pages' => $paginatedServices->hasMorePages(),
                ]
            ];
        });
    }
}

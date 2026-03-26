<?php

namespace App\Observers;

use App\Models\Chambre;
use App\Services\Hotel\HotelProfileService;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

/**
 * Observer pour invalider le cache de l'hôtel 
 * quand une chambre est modifiée (prix, disponibilité, etc.)
 */
class ChambreObserver
{
    protected HotelProfileService $hotelprofileService;

    public function __construct(HotelProfileService $hotelprofileService)
    {
        $this->hotelprofileService = $hotelprofileService;
    }

    /**
     * Quand une chambre est créée.
     */
    public function created(Chambre $chambre)
    {
        $this->invalidateCache($chambre, 'created');
    }

    /**
     * Quand une chambre est mise à jour.
     */
    public function updated(Chambre $chambre)
    {
        // Vérifier si le prix ou le statut a changé
        if ($chambre->isDirty(['prix_nuitee', 'statut', 'is_active'])) {
            $this->invalidateCache($chambre, 'updated');
        }
    }

    /**
     * Quand une chambre est supprimée.
     */
    public function deleted(Chambre $chambre)
    {
        $this->invalidateCache($chambre, 'deleted');
    }

    /**
     * Invalide le cache de l'hôtel associé à la chambre.
     */
    private function invalidateCache(Chambre $chambre, string $action)
    {
        // Invalider le cache du prix minimum
        Cache::forget("hotel_min_price_{$chambre->idHotel}");
        
        // Invalider le cache complet de l'hôtel (car le min_price est dedans)
        //$this->HotelProfileService->invalidateHotelCacheById($chambre->idHotel);
    }
}
<?php

namespace App\Services\Agence;

use App\Models\Hotel;
use App\Models\Chambre;
use Carbon\Carbon;

class HotelFilterService
{
    /**
     * Application des filtres de recherche
     */
    public function applySearchFilters($query, array $searchData, int $totalPersonnes): void
    {
        // Filtre par destination
        if (!empty($searchData['destination'])) {
            $this->applyDestinationFilter($query, $searchData['destination']);
        }
        
        // Filtre par disponibilité des chambres
        $checkIn = Carbon::parse($searchData['check_in']);
        $checkOut = Carbon::parse($searchData['check_out']);
        
        $this->applyAvailabilityFilter($query, $totalPersonnes, $checkIn, $checkOut);
    }
    
    /**
     * Récupère les chambres disponibles pour un hôtel
     */
    public function getAvailableRooms(Hotel $hotel, array $searchParams, int $totalPersonnes)
    {
        $checkIn = Carbon::parse($searchParams['check_in']);
        $checkOut = Carbon::parse($searchParams['check_out']);
        
        return $hotel->chambres()
            ->where('capacite', '>=', $totalPersonnes)
            ->where('statut', 'disponible')
            ->where('is_active', true)
            ->whereDoesntHave('reservations', function ($query) use ($checkIn, $checkOut) {
                $this->applyRoomAvailabilityFilter($query, $checkIn, $checkOut);
            })
            ->get();
    }
    
    /**
     * Vérifie si une chambre est disponible
     */
    public function isRoomAvailable(Chambre $chambre, Carbon $checkIn, Carbon $checkOut): bool
    {
        return $chambre->reservations()
            ->where(function ($query) use ($checkIn, $checkOut) {
                $this->applyRoomAvailabilityFilter($query, $checkIn, $checkOut);
            })
            ->whereIn('statut', ['confirmée', 'en_attente', 'check-in'])
            ->doesntExist();
    }
    
    /**
     * Filtre par destination
     */
    private function applyDestinationFilter($query, string $destination): void
    {
        $query->where(function($q) use ($destination) {
            $q->where('ville', 'like', "%{$destination}%")
              ->orWhere('pays', 'like', "%{$destination}%");
        });
    }
    
    /**
     * Filtre par disponibilité
     */
    private function applyAvailabilityFilter($query, int $totalPersonnes, Carbon $checkIn, Carbon $checkOut): void
    {
        $query->whereHas('chambres', function ($q) use ($totalPersonnes, $checkIn, $checkOut) {
            $q->where('capacite', '>=', $totalPersonnes)
              ->where('statut', 'disponible')
              ->where('is_active', true)
              ->whereDoesntHave('reservations', function ($res) use ($checkIn, $checkOut) {
                  $this->applyRoomAvailabilityFilter($res, $checkIn, $checkOut);
              });
        });
    }
    
    /**
     * Filtre de disponibilité pour les chambres
     */
    private function applyRoomAvailabilityFilter($query, Carbon $checkIn, Carbon $checkOut): void
    {
        $query->where(function ($q) use ($checkIn, $checkOut) {
            $q->whereBetween('date_debut', [$checkIn, $checkOut->copy()->subDay()])
              ->orWhereBetween('date_fin', [$checkIn->copy()->addDay(), $checkOut])
              ->orWhere(function ($overlap) use ($checkIn, $checkOut) {
                  $overlap->where('date_debut', '<=', $checkIn)
                          ->where('date_fin', '>=', $checkOut);
              });
        })->whereIn('statut', ['confirmée', 'en_attente', 'check-in']);
    }
}
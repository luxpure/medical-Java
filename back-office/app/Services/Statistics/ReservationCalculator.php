<?php

namespace App\Services\Statistics;

use App\Models\Chambre;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class ReservationCalculator
{
    /**
     * Calcule le nombre total de réservations
     */
    public function totalReservations(int $hotelId, Collection $reservations): int
    {
        return $this->filterByHotel($reservations, $hotelId)->count();
    }

    /**
     * Calcule le taux d'occupation
     */
    public function occupancyRate(int $hotelId, Collection $reservations, Carbon $startDate, Carbon $endDate): float
    {
        // 1. On ne compte que les chambres actives pour ne pas plomber les stats
        $totalRooms = Chambre::where('idHotel', $hotelId)
            ->where('is_active', true) 
            ->count();

        // 2. En hôtellerie, on calcule sur les nuits. 
        $totalNightsAvailable = $totalRooms * $startDate->diffInDays($endDate);

        if ($totalNightsAvailable <= 0) return 0;

        $occupied = $this->nightsOccupied($hotelId, $reservations, $startDate, $endDate);

        return round(($occupied / $totalNightsAvailable) * 100, 2);
    }

    /**
     * Calcule les chambres disponibles
     */
    public function availableRooms(int $hotelId, Collection $reservations): int
    {
        $totalRooms = Chambre::where('idHotel', $hotelId)->count();
        $occupiedRooms = $this->chambresOccupied($hotelId, $reservations);
        return $totalRooms - $occupiedRooms;
    }

    /**
     * Calcule le taux d'annulation
     */
    public function cancellationRate(int $hotelId, Collection $reservations): float
    {
        $filteredReservations = $this->filterByHotel($reservations, $hotelId);
        $total = $filteredReservations->count();
        $cancelled = $this->countByStatus($hotelId, $reservations, 'annulée');

        return $total > 0 ? round(($cancelled / $total) * 100, 2) : 0;
    }

    /**
     * Compte les réservations par statut
     */
    public function countByStatus(int $hotelId, Collection $reservations, string $status): int
    {
        return $this->filterByHotel($reservations, $hotelId)
            ->where('statut', $status)
            ->count();
    }

    /**
     * Calcule les chambres occupées
     */
    public function chambresOccupied(int $hotelId, Collection $reservations): int
    {
        return $this->filterByHotel($reservations, $hotelId)
            ->whereIn('statut', ['check-in', 'confirmée'])
            ->count();
    }

    /**
     * Calcule les nuits occupées
     */
    public function nightsOccupied(int $hotelId, Collection $reservations, Carbon $startDate, Carbon $endDate): int
    {
        return $this->filterByHotel($reservations, $hotelId)
            ->whereIn('statut', ['confirmée', 'check-in', 'check-out',])
            ->sum(function ($res) use ($startDate, $endDate) {
                $start = Carbon::parse($res->date_debut);
                $end = Carbon::parse($res->date_fin);

                $adjustedStart = $start->greaterThan($startDate) ? $start : $startDate;
                $adjustedEnd = $end->lessThan($endDate) ? $end : $endDate;

                return max(0, $adjustedStart->diffInDays($adjustedEnd));
            });
    }

    /**
     * Compte les clients uniques
     */
    public function uniqueClients(int $hotelId, Collection $reservations): int
    {
        return $this->filterByHotel($reservations, $hotelId)
            ->pluck('client_id')
            ->filter()
            ->unique()
            ->count();
    }

    /**
     * Récupère les meilleurs clients
     */
    public function topClients(int $hotelId, Collection $reservations, int $limit = 5): Collection
    {
        $paidReservations = $this->filterByHotel($reservations, $hotelId)
            ->where('statut_paiement', 'payé');
        
        $paidReservations= $paidReservations->groupBy('client_id')
            ->map(fn($group) => [
                'client' => $group->first()->client->nom_complet,
                'count' => $group->count(),
                'revenue' => $group->sum('montant_total'),
            ])
            ->sortByDesc('revenue')
            ->take($limit)
            ->values();
        return $paidReservations;
             
    }

    /**
     * Filtre les réservations par hôtel
     */
    private function filterByHotel(Collection $reservations, int $hotelId): Collection
    {
        return $reservations->filter(function ($reservation) use ($hotelId) {
            return $reservation->chambre && $reservation->chambre->idHotel == $hotelId;
        });
    }
}
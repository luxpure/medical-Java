<?php

namespace App\Services\Statistics;

use App\Models\Chambre;
use App\Models\Paiement;
use Illuminate\Support\Collection;
use Carbon\Carbon;

class RevenueCalculator
{
    /**
     * Calcule le revenu total
     */
    public function totalRevenue(int $hotelId, Collection $reservations): float
    {
        $reservationIds = $this->filterByHotel($reservations, $hotelId)
            ->pluck('reservation_id');

        return Paiement::where('statut', 'réussi')
            ->whereHas('facture', function ($q) use ($reservationIds) {
                $q->whereIn('reservation_id', $reservationIds);
            })
            ->whereHas('facture.reservation.chambre', function ($q) use ($hotelId) {
                $q->where('idHotel', $hotelId);
            })
            ->sum('montant');
    }

    /**
     * Calcule le revenu moyen par réservation
     */
    public function avgRevenue(int $hotelId, Collection $reservations): float
    {
        $total = $this->totalRevenue($hotelId, $reservations);
        $count = $this->filterByHotel($reservations, $hotelId)->count();

        return $count > 0 ? round($total / $count, 2) : 0;
    }

    /**
     * Calcule le RevPAR (Revenue Per Available Room)
     */
    public function revpar(int $hotelId, Collection $reservations, Carbon $startDate, Carbon $endDate): float
    {
        $totalRevenue = $this->totalRevenue($hotelId, $reservations);
        $totalRooms = Chambre::where('idHotel', $hotelId)->count();
        $totalNightsAvailable = $totalRooms * $startDate->diffInDays($endDate);

        return $totalNightsAvailable > 0 
            ? round($totalRevenue / $totalNightsAvailable, 2) 
            : 0;
    }

    /**
     * Statistiques de paiement par statut
     */
    public function paymentStatsByStatus(int $hotelId, Collection $paiements): array
    {
        $filteredPaiements = $this->filterPaiementsByHotel($paiements, $hotelId);

        $statusMap = [
            'réussi' => 'réussi',
            'échoué' => 'échoué',
            'en_attente' => 'en_attente',
            'remboursé' => 'remboursé',
        ];

        $stats = [];
        foreach ($statusMap as $key => $dbStatus) {
            $stats[$key] = $filteredPaiements->where('statut', $dbStatus)->sum('montant');
        }

        return $stats;
    }

    /**
     * Revenu par type de chambre
     */
    public function revenueByRoomType(int $hotelId, Collection $reservations): Collection
    {
        return $this->filterByHotel($reservations, $hotelId)
            ->groupBy(fn($res) => $res->chambre->typeChambre->nom ?? 'Inconnu')
            ->map(fn($group) => [
                'count' => $group->count(),
                'revenue' => $group->where('statut_paiement', 'payé')->sum('montant_total'),
            ]);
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

    /**
     * Filtre les paiements par hôtel
     */
    private function filterPaiementsByHotel(Collection $paiements, int $hotelId): Collection
    {
        return $paiements->filter(function ($paiement) use ($hotelId) {
            return $paiement->facture
                && $paiement->facture->reservation
                && $paiement->facture->reservation->chambre
                && $paiement->facture->reservation->chambre->idHotel == $hotelId;
        });
    }
}
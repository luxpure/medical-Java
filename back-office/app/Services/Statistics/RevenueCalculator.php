<?php

namespace App\Services\Statistics;

use App\Models\Chambre;
use App\Models\Paiement;
use Illuminate\Support\Collection;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

    class RevenueCalculator
    {

        private ReservationCalculator $reservationCalculator;

        public function __construct()
        {
            // On instancie le calculateur de réservations
            $this->reservationCalculator = new ReservationCalculator();
        }
        /**
         * Calcule le revenu total
         */
        public function totalRevenue(int $hotelId, Collection $reservations): float
        {
            // On récupère les IDs des réservations de la collection déjà filtrée
            $reservationIds = $reservations->pluck('reservation_id');

            if ($reservationIds->isEmpty()) {
                return 0.0;
            }

            // On calcule la somme des paiements réussis liés à ces réservations
            return (float) Paiement::where('statut', 'réussi')
                ->whereHas('facture', function ($query) use ($reservationIds) {
                    $query->whereIn('reservation_id', $reservationIds);
                })
                ->sum('montant');
        }

        /**
         * Calcule ADR
         */
        public function averageDailyRate(int $hotelId, Collection $reservations, Carbon $startDate, Carbon $endDate): float
        {
            // 1. On prend le Revenu TOTAL HEBERGEMENT (HT) 
            // Idéalement, on somme le montant_ht des factures liées aux réservations de la période
            $totalRoomRevenue = $reservations->sum(function($res) {
                return $res->factures->whereIn('statut', ['payée', 'partiellement_payée'])
                                ->sum('montant_ht');
            });

            // 2. On divise par les NUITS REELLES
            $nights = $this->reservationCalculator->nightsOccupied($hotelId, $reservations, $startDate, $endDate);
            return $nights > 0 ? round($totalRoomRevenue / $nights, 2) : 0;
        }


        /**
         * Calcule le RevPAR (Revenue Per Available Room)
         */
        public function revpar(int $hotelId, Collection $reservations, Carbon $startDate, Carbon $endDate): float
        {
            $totalRevenue = $this->totalRevenue($hotelId, $reservations);
            $totalRooms = Chambre::where('idHotel', $hotelId)->count();
            
            // Correction ici : On utilise diffInDays avec des dates formatées à minuit
            // ou on utilise ceil() / round() pour avoir un entier.
            $daysInPeriod = (int) $startDate->startOfDay()->diffInDays($endDate->startOfDay());
            
            // Sécurité : si la période est sur le même jour, on compte 1 jour
            $daysInPeriod = $daysInPeriod ?: 1;

            $totalNightsAvailable = $totalRooms * $daysInPeriod;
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
                    'revenue' => $group->sum(function($res) {
                        return $res->factures->whereIn('statut', ['payée', 'partiellement_payée'])->sum('montant_ht');
                    }),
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
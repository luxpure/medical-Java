<?php

namespace App\Services\Statistics;

use App\Models\Chambre;
use App\Models\Reservation;
use App\Models\Paiement;
use App\Models\TypeChambre;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class StatisticsService
{
    private ReservationCalculator $reservationCalculator;
    private RevenueCalculator $revenueCalculator;
    private ChartDataService $chartDataService;
    private HistoricalDataService $historicalDataService;

    public function __construct()
    {
        $this->reservationCalculator = new ReservationCalculator();
        $this->revenueCalculator = new RevenueCalculator();
        $this->chartDataService = new ChartDataService();
        $this->historicalDataService = new HistoricalDataService();
    }

    /**
     * Récupère les statistiques pour une période donnée
     */
    public function getStatistics(int $hotelId, string $start, string $end, bool $withHistory = true): array
    {
        $startDate = Carbon::parse($start)->startOfDay();
        $endDate = Carbon::parse($end)->endOfDay();

        // Récupérer les données de base
        $reservations = $this->getReservationsForPeriod($hotelId, $startDate, $endDate);
        $paiements = $this->getPaiementsForPeriod($hotelId, $startDate, $endDate);

        // Calculer les statistiques principales
        $stats = $this->calculateMainStatistics($hotelId, $reservations, $paiements, $startDate, $endDate);

        // Ajouter les données historiques si demandé
        if ($withHistory) {
            $stats = $this->historicalDataService->addHistoricalData(
                $stats, $hotelId, $startDate, $endDate
            );
        }

        return $stats;
    }

    /**
     * Récupère toutes les données de graphiques
     */
    public function getChartsData(int $hotelId, string $start, string $end): array
    {
        return $this->chartDataService->getAllChartsData($hotelId, $start, $end);
    }

    /**
     * Récupère les réservations récentes
     */
    public function getRecentReservations(int $hotelId, int $limit = 3): array
    {
        return Reservation::with(['chambre.typeChambre'])
            ->whereHas('chambre', fn($q) => $q->where('idHotel', $hotelId))
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get()
            ->map(function ($reservation) {
                return [
                    'id' => $reservation->reservation_id,
                    'client' => $reservation->client,
                    'telephone' => $reservation->telephone ?? 'Non renseigné',
                    'email' => $reservation->email,
                    'statut' => $reservation->statut,
                    'date_debut' => $reservation->date_debut,
                    'date_fin' => $reservation->date_fin,
                    'montant_total' => $reservation->montant_total,
                    'statut_paiement' => $reservation->statut_paiement,
                    'chambre' => $reservation->chambre->numero_chambre ?? 'N/A',
                    'type' => $reservation->chambre->typeChambre->nom ?? 'N/A',
                    'canal' => $reservation->source_reservation ?? 'Direct',
                    'date_creation' => $reservation->created_at,
                ];
            })
            ->toArray();
    }

    /**
     * Récupère les réservations pour une période
     */
    private function getReservationsForPeriod(int $hotelId, Carbon $startDate, Carbon $endDate): Collection
    {
        return Reservation::with('chambre.typeChambre')
            ->whereHas('chambre', fn($q) => $q->where('idHotel', $hotelId))
            ->where(function ($q) use ($startDate, $endDate) {
                $q->whereBetween('date_debut', [$startDate, $endDate])
                  ->orWhereBetween('date_fin', [$startDate, $endDate])
                  ->orWhere(function ($sub) use ($startDate, $endDate) {
                      $sub->where('date_debut', '<', $startDate)
                          ->where('date_fin', '>', $endDate);
                  });
            })
            ->get();
    }

    /**
     * Récupère les paiements pour une période
     */
    private function getPaiementsForPeriod(int $hotelId, Carbon $startDate, Carbon $endDate): Collection
    {
        return Paiement::whereBetween('date_paiement', [$startDate, $endDate])
            ->whereHas('facture.reservation.chambre', function($q) use ($hotelId) {
                $q->where('idHotel', $hotelId);
            })
            ->get();
    }

    /**
     * Calcule les statistiques principales
     */
    private function calculateMainStatistics(
        int $hotelId, 
        Collection $reservations, 
        Collection $paiements, 
        Carbon $startDate, 
        Carbon $endDate
    ): array {
        return [
            // KPIs principaux
            'totalReservations' => $this->reservationCalculator->totalReservations($hotelId, $reservations),
            'totalRevenue' => $this->revenueCalculator->totalRevenue($hotelId, $reservations),
            'occupancyRate' => $this->reservationCalculator->occupancyRate($hotelId, $reservations, $startDate, $endDate),
            'availableRooms' => $this->reservationCalculator->availableRooms($hotelId, $reservations),
            'avgReservation' => $this->revenueCalculator->averageDailyRate($hotelId, $reservations, $startDate, $endDate),
            'revpar' => $this->revenueCalculator->revpar($hotelId, $reservations, $startDate, $endDate),
            'cancellationRate' => $this->reservationCalculator->cancellationRate($hotelId, $reservations),
            
            // Données complémentaires
            'totalRooms' => Chambre::where('idHotel', $hotelId)->count(),
            'confirmed' => $this->reservationCalculator->countByStatus($hotelId, $reservations, 'confirmée'),
            'checkedIn' => $this->reservationCalculator->countByStatus($hotelId, $reservations, 'check-in'),
            'checkedOut' => $this->reservationCalculator->countByStatus($hotelId, $reservations, 'check-out'),
            'cancelled' => $this->reservationCalculator->countByStatus($hotelId, $reservations, 'annulée'),
            'chambresOccupied' => $this->reservationCalculator->chambresOccupied($hotelId, $reservations),
            'uniqueClients' => $this->reservationCalculator->uniqueClients($hotelId, $reservations),
            'topClients' => $this->reservationCalculator->topClients($hotelId, $reservations),
            'paymentStats' => $this->revenueCalculator->paymentStatsByStatus($hotelId, $paiements),
            'byRoomType' => $this->revenueCalculator->revenueByRoomType($hotelId, $reservations),
        ];
    }
}
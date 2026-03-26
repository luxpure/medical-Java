<?php

namespace App\Services\Statistics;

use App\Models\Reservation;
use Carbon\Carbon;

class HistoricalDataService
{
    private ReservationCalculator $reservationCalculator;
    private RevenueCalculator $revenueCalculator;

    public function __construct()
    {
        $this->reservationCalculator = new ReservationCalculator();
        $this->revenueCalculator = new RevenueCalculator();
    }

    /**
     * Ajoute les données de comparaison avec la période précédente
     */
    public function addHistoricalData(array $currentStats, int $hotelId, Carbon $startDate, Carbon $endDate): array
    {
        $previousReservations = $this->getPreviousPeriodReservations($hotelId, $startDate, $endDate);
        $historicalStats = $this->calculateHistoricalStats($hotelId, $previousReservations, $startDate, $endDate);

        return $this->formatComparisonData($currentStats, $historicalStats);
    }

    /**
     * Récupère les réservations de la période précédente
     */
    private function getPreviousPeriodReservations(int $hotelId, Carbon $startDate, Carbon $endDate)
    {
        $duration = $startDate->diffInDays($endDate);
        $previousStart = $startDate->copy()->subDays($duration + 1);
        $previousEnd = $startDate->copy()->subDay();

        return Reservation::with('chambre.typeChambre')
            ->whereHas('chambre', fn($q) => $q->where('idHotel', $hotelId))
            ->where(function ($q) use ($previousStart, $previousEnd) {
                $q->whereBetween('date_debut', [$previousStart, $previousEnd])
                  ->orWhereBetween('date_fin', [$previousStart, $previousEnd])
                  ->orWhere(function ($sub) use ($previousStart, $previousEnd) {
                      $sub->where('date_debut', '<', $previousStart)
                          ->where('date_fin', '>', $previousEnd);
                  });
            })
            ->get();
    }

    /**
     * Calcule les statistiques historiques
     */
    private function calculateHistoricalStats(int $hotelId, $previousReservations, Carbon $startDate, Carbon $endDate): array
    {
        $duration = $startDate->diffInDays($endDate);
        $previousStart = $startDate->copy()->subDays($duration + 1);
        $previousEnd = $startDate->copy()->subDay();

        return [
            'totalReservations' => $this->reservationCalculator->totalReservations($hotelId, $previousReservations),
            'totalRevenue' => $this->revenueCalculator->totalRevenue($hotelId, $previousReservations),
            'occupancyRate' => $this->reservationCalculator->occupancyRate($hotelId, $previousReservations, $previousStart, $previousEnd),
            'availableRooms' => $this->reservationCalculator->availableRooms($hotelId, $previousReservations),
            'avgReservation' => $this->revenueCalculator->averageDailyRate($hotelId, $previousReservations, $previousStart, $previousEnd),
            'revpar' => $this->revenueCalculator->revpar($hotelId, $previousReservations, $previousStart, $previousEnd),
            'cancellationRate' => $this->reservationCalculator->cancellationRate($hotelId, $previousReservations),
        ];
    }

    /**
     * Formate les données de comparaison
     */
    private function formatComparisonData(array $currentStats, array $historicalStats): array
    {
        $result = [];
        
        foreach ($currentStats as $key => $currentValue) {
            if (isset($historicalStats[$key])) {
                $result[$key] = [
                    'value' => $currentValue,
                    'previous' => $historicalStats[$key]
                ];
            } else {
                $result[$key] = $currentValue;
            }
        }

        return $result;
    }
}
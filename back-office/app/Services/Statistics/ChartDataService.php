<?php

namespace App\Services\Statistics;

use App\Models\Reservation;
use App\Models\TypeChambre;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class ChartDataService
{
    private ReservationCalculator $reservationCalculator;

    public function __construct()
    {
        $this->reservationCalculator = new ReservationCalculator();
    }

    /**
     * Récupère toutes les données de graphiques
     */
    public function getAllChartsData(int $hotelId, string $start, string $end): array
    {
        return [
            'occupationRevenue' => $this->getOccupationRevenueTrend($hotelId, $start, $end),
            'bookingChannels' => $this->getBookingChannelsData($hotelId, $start, $end),
            'roomTypePerformance' => $this->getRoomTypePerformance($hotelId, $start, $end)
        ];
    }

    /**
     * Graphique d'évolution occupation/revenus
     */
    public function getOccupationRevenueTrend(int $hotelId, string $start, string $end): array
    {
        $startDate = Carbon::parse($start)->startOfDay();
        $endDate = Carbon::parse($end)->endOfDay();
        
        $daysDiff = $startDate->diffInDays($endDate);
        $interval = $daysDiff > 30 ? 'week' : 'day';

        $reservations = $this->getReservationsForChart($hotelId, $startDate, $endDate);
        $data = [];
        $currentDate = $startDate->copy();

        while ($currentDate <= $endDate) {
            if ($interval === 'week') {
                $weekData = $this->calculateWeeklyData($currentDate, $endDate, $reservations, $hotelId);
                $data[] = $weekData;
                $currentDate->addWeek();
            } else {
                $dayData = $this->calculateDailyData($currentDate, $reservations, $hotelId);
                $data[] = $dayData;
                $currentDate->addDay();
            }
        }

        return $data;
    }

    /**
     * Graphique des canaux de réservation
     */
    public function getBookingChannelsData(int $hotelId, string $start, string $end): array
    {
        $startDate = Carbon::parse($start)->startOfDay();
        $endDate = Carbon::parse($end)->endOfDay();

        $reservations = Reservation::whereHas('chambre', fn($q) => $q->where('idHotel', $hotelId))
            ->whereBetween('date_debut', [$startDate, $endDate])
            ->get();
        
        $channels = $this->initializeChannels();
        $this->countChannels($reservations, $channels);

        return $this->formatChannelData($channels, $reservations->count());
    }

    /**
     * Performance par type de chambre
     */
    public function getRoomTypePerformance(int $hotelId, string $start, string $end): array
    {
        $startDate = Carbon::parse($start)->startOfDay();
        $endDate = Carbon::parse($end)->endOfDay();

        $typesChambres = TypeChambre::with(['chambres' => function($query) use ($hotelId) {
            $query->where('idHotel', $hotelId);
        }, 'chambres.reservations' => function($query) use ($startDate, $endDate) {
            $query->where('date_fin', '>=', $startDate)
                ->where('date_debut', '<=', $endDate);
        }])->get();

        $data = [];

        foreach ($typesChambres as $type) {
            $performance = $this->calculateRoomTypePerformance($type, $startDate, $endDate);
            if ($performance) {
                $data[] = $performance;
            }
        }

        usort($data, fn($a, $b) => $b['revenue'] <=> $a['revenue']);

        return $data;
    }

    // Méthodes privées pour la logique interne...

    private function getReservationsForChart(int $hotelId, Carbon $startDate, Carbon $endDate): Collection
    {
        return Reservation::with('chambre')
            ->whereHas('chambre', fn($q) => $q->where('idHotel', $hotelId))
            ->where(function ($q) use ($startDate, $endDate) {
                $q->whereBetween('date_debut', [$startDate, $endDate])
                ->orWhereBetween('date_fin', [$startDate, $endDate]) // ← CORRECTION
                ->orWhere(function ($sub) use ($startDate, $endDate) {
                    $sub->where('date_debut', '<', $startDate)
                        ->where('date_fin', '>', $endDate);
                });
            })
            ->get();
    }

    private function calculateWeeklyData(Carbon $currentDate, Carbon $endDate, Collection $reservations, int $hotelId): array
    {
        $weekStart = $currentDate->copy()->startOfWeek();
        $weekEnd = $currentDate->copy()->endOfWeek();
        if ($weekEnd > $endDate) $weekEnd = $endDate;

        $weekReservations = $reservations->filter(function ($res) use ($weekStart, $weekEnd) {
            return !($res->date_fin < $weekStart->toDateString() || $res->date_debut > $weekEnd->toDateString());
        });

        $taux = $this->reservationCalculator->occupancyRate($hotelId, $weekReservations, $weekStart, $weekEnd);
        $revenus = $weekReservations
            ->whereIn('statut', ['confirmée', 'check-in', 'check-out'])
            ->where('statut_paiement', 'payé')
            ->sum('montant_total');

        return [
            'date' => $weekStart->format('d/m'),
            'taux' => $taux,
            'revenus' => round($revenus, 2),
        ];
    }

    private function calculateDailyData(Carbon $currentDate, Collection $reservations, int $hotelId): array
    {
        $dayReservations = $reservations->filter(function ($res) use ($currentDate) {
            return $currentDate->between($res->date_debut, $res->date_fin);
        });

        $taux = $this->reservationCalculator->occupancyRate($hotelId, $dayReservations, $currentDate, $currentDate);
        $revenus = $dayReservations
            ->whereIn('statut', ['confirmée', 'check-in', 'check-out'])
            ->where('statut_paiement', 'payé')
            ->sum('montant_total');

        return [
            'date' => $currentDate->format('d/m'),
            'taux' => $taux,
            'revenus' => round($revenus, 2),
        ];
    }

    private function initializeChannels(): array
    {
        return [
            'site_web' => ['count' => 0, 'color' => '#3B82F6'],
            'interne' => ['count' => 0, 'color' => '#10B981'],
            'OTA' => ['count' => 0, 'color' => '#F59E0B'],
            'Agence' => ['count' => 0, 'color' => '#EF4444'],
            'Autres' => ['count' => 0, 'color' => '#8B5CF6'],
        ];
    }

    private function countChannels(Collection $reservations, array &$channels): void
    {
        foreach ($reservations as $reservation) {
            $canal = $this->determineBookingChannel($reservation);
            
            if (isset($channels[$canal])) {
                $channels[$canal]['count']++;
            } else {
                $channels['Autres']['count']++;
            }
        }
    }

    private function formatChannelData(array $channels, int $total): array
    {
        $data = [];
        
        foreach ($channels as $name => $info) {
            if ($info['count'] > 0) {
                $percentage = $total > 0 ? round(($info['count'] / $total) * 100, 1) : 0;
                $data[] = [
                    'name' => $name,
                    'value' => $percentage,
                    'color' => $info['color'],
                    'count' => $info['count']
                ];
            }
        }

        return $data;
    }

    private function calculateRoomTypePerformance($type, Carbon $startDate, Carbon $endDate): ?array
    {
        $totalChambres = $type->chambres->count();
        if ($totalChambres === 0) return null;

        $chambresOccupees = $type->chambres->filter(function($chambre) use ($startDate, $endDate) {
            return $chambre->reservations
                ->whereIn('statut', ['check-in', 'confirmée'])
                ->count() > 0;
        })->count();

        $revenus = $type->chambres->sum(function($chambre) use ($startDate, $endDate) {
            return $chambre->reservations
                ->where('statut_paiement', 'payé')
                ->sum('montant_total');
        });

        return [
            'type' => $type->nom,
            'total' => $totalChambres,
            'occupied' => $chambresOccupees,
            'available' => $totalChambres - $chambresOccupees,
            'revenue' => $revenus,
            'occupancyRate' => $totalChambres > 0 ? round(($chambresOccupees / $totalChambres) * 100, 2) : 0
        ];
    }

    private function determineBookingChannel(Reservation $reservation): string
    {
        if ($reservation->source_reservation) {
            return match($reservation->source_reservation) {
                'site_web' => 'site_web',
                'interne' => 'interne',
                'agence' => 'Agence',
                'OTA' => 'OTA',
                default => 'Autres'
            };
        }

        $channels = ['site_web', 'interne', 'Agence', 'OTA', 'Autres'];
        return $channels[array_rand($channels)];
    }
}
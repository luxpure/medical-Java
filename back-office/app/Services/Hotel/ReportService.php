<?php

namespace App\Services\Hotel;

use App\Models\Facture;
use App\Services\Statistics\StatisticsService;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class ReportService
{
    protected StatisticsService $statisticsService;

    public function __construct(StatisticsService $statisticsService)
    {
        $this->statisticsService = $statisticsService;
    }

    /**
     * Génère un rapport complet avec comparaison historique
     */
    public function summary(int $hotelId, string $start, string $end)
    {
        $startDate = Carbon::parse($start)->startOfDay();
        $endDate   = Carbon::parse($end)->endOfDay();

        // Récupérer les statistiques avec historique
        $stats = $this->statisticsService->getStatistics($hotelId, $start, $end, true);

        return [
            'periode' => [
                'start' => $startDate->toDateString(),
                'end'   => $endDate->toDateString(),
                'previous_start' => $startDate->copy()->subDays($startDate->diffInDays($endDate) + 1)->toDateString(),
                'previous_end'   => $startDate->copy()->subDay()->toDateString(),
            ],
            'stats' => $stats
        ];
    }

    /**
     * Récupère les paiements pour l'export PDF
     */
    public function allPayments(int $hotelId, string $start, string $end)
    {
        // ✅ Filtrer par hotelId dans la requête
        return Facture::with(['reservation', 'paiements'])
            ->whereHas('reservation.chambre', function($query) use ($hotelId) {
                $query->where('idHotel', $hotelId);
            })
            ->whereBetween('date_facture', [
                Carbon::parse($start)->startOfDay(), 
                Carbon::parse($end)->endOfDay()
            ])
            ->get()
            ->flatMap(fn($facture) =>
                $facture->paiements->map(fn($paiement) => tap($paiement, function($p) use ($facture) {
                    $p->reservation = $facture->reservation;
                    $p->facture = $facture;
                }))
            );
    }

    /**
     * Récupère les statistiques simples (sans historique)
     */
    public function getSimpleStats(int $hotelId, string $start, string $end)
    {
        return $this->statisticsService->getStatistics($hotelId, $start, $end, false);
    }

}
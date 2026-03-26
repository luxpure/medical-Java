<?php

namespace App\Http\Controllers\API\Hotel;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\Statistics\StatisticsService;
use App\Services\Statistics\PeriodResolverService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class StatisticsController extends Controller
{
    protected StatisticsService $statisticsService;
    protected PeriodResolverService $periodResolver;

    public function __construct(StatisticsService $statisticsService,PeriodResolverService $periodResolver) {
        $this->statisticsService = $statisticsService;
        $this->periodResolver = $periodResolver;
    }

    /**
     * Récupère les statistiques pour le dashboard
     */
    public function dashboard(Request $request)
    {
        $user = Auth::user();
        $hotelId = $user->hotel->idHotel;
        $preset = $request->input('preset');
        $start = $request->input('start');
        $end = $request->input('end');

        // Résoudre la période
        [$start, $end] = $this->periodResolver->resolvePeriod($preset, $start, $end);

        try {
            $stats = $this->statisticsService->getStatistics($hotelId,$start, $end, true);

            return response()->json([
                'success' => true,
                'data' => [
                    'periode' => [
                        'start' => $start,
                        'end' => $end,
                    ],
                    'stats' => $stats
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    /**
     * Récupère les données pour les graphiques
     */
    public function charts(Request $request)
    {
        $user = Auth::user();
        $hotelId = $user->hotel->idHotel;
        $preset = $request->input('preset');
        $start = $request->input('start');
        $end = $request->input('end');
        if (!$hotelId) {
        return response()->json([
            'success' => false,
            'message' => 'hotel_id manquant'
        ], 400);
    }

        // Résoudre la période
        [$start, $end] = $this->periodResolver->resolvePeriod($preset, $start, $end);

        try {
            $chartsData = $this->statisticsService->getChartsData($hotelId,$start, $end);

            return response()->json([
                'success' => true,
                'data' => [
                    'periode' => [
                        'start' => $start,
                        'end' => $end,
                    ],
                    'charts' => $chartsData
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des données graphiques',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupère les réservations récentes
     */
    public function recentReservations(Request $request)
    {
        $user = Auth::user();
        $hotelId = $user->hotel->idHotel;
        $limit = 3;

        try {
            $reservations = $this->statisticsService->getRecentReservations($hotelId,$limit);

            return response()->json([
                'success' => true,
                'data' => [
                    'reservations' => $reservations
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des réservations récentes',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
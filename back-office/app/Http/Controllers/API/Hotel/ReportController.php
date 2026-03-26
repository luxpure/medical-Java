<?php

namespace App\Http\Controllers\API\Hotel;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Services\Hotel\ReportService;
use App\Services\Statistics\PeriodResolverService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class ReportController extends Controller
{
    protected ReportService $reportService;
    protected PeriodResolverService $periodResolver;
    protected int $hotelId;

    public function __construct(
        ReportService $reportService,
        PeriodResolverService $periodResolver
    ) {
        $this->reportService = $reportService;
        $this->periodResolver = $periodResolver;
        
        // ✅ Récupérer l'hotelId de l'utilisateur connecté
        $user = Auth::user();
        $this->hotelId = $user->hotel->idHotel;
    }

    /**
     * Export PDF du rapport
     */
    public function exportPdf(Request $request)
    {
        $preset = $request->input('preset');
        $start = $request->input('start');
        $end = $request->input('end');

        try {
            $user = Auth::user();
            $hotel = $user->hotel ?? null;
            // Résoudre la période
            [$start, $end] = $this->periodResolver->resolvePeriod($preset, $start, $end);

            // ✅ Passer l'hotelId aux méthodes du service
            $summary = $this->reportService->summary($this->hotelId, $start, $end);
            $paiements = $this->reportService->allPayments($this->hotelId, $start, $end);

            $pdf = Pdf::loadView('pdf.hotel-report', [
                'stats' => $summary['stats'],
                'paiements' => $paiements,
                'hotel' => $hotel,
                'periode' => $summary['periode']
            ])->setPaper('a4', 'portrait');
            return $pdf->download("Report_{$start}_to_{$end}.pdf");

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la génération du PDF',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
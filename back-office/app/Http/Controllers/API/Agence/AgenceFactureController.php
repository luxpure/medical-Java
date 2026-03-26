<?php

namespace App\Http\Controllers\Api\Agence;

use App\Http\Controllers\Controller;
use App\Services\Facture\AgenceFactureService;
use App\Services\Facture\FacturePdfService;
use App\Models\Facture;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Response;
use Illuminate\Support\Facades\Auth;
use Barryvdh\DomPDF\Facade\Pdf;
use Exception;

/**
 * Controller pour les factures Agence
 * Utilise le nouveau AgenceFactureService unifié
 */
class AgenceFactureController extends Controller
{
    public function __construct(
        private readonly AgenceFactureService $factureService,
        private readonly FacturePdfService $pdfService
    ) {}

    /**
     * Lister les factures de l'agence
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();
            $agenceId = $user->agencePartenaire->idAgence ?? null;

            if (!$agenceId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucune agence associée'
                ], 404);
            }

            $perPage = $request->input('per_page', 15);
            $filters = [
                'statut' => $request->input('statut'),
                'nature' => $request->input('nature'),
                'date_debut' => $request->input('date_debut'),
                'date_fin' => $request->input('date_fin'),
                'search' => $request->input('search'),
            ];

            $factures = $this->factureService->listFactures($agenceId, $perPage, $filters);

            return response()->json([
                'success' => true,
                'message' => 'Factures récupérées avec succès',
                'data' => $factures->items(),
                'pagination' => [
                    'current_page' => $factures->currentPage(),
                    'last_page' => $factures->lastPage(),
                    'per_page' => $factures->perPage(),
                    'total' => $factures->total(),
                    'from' => $factures->firstItem(),
                    'to' => $factures->lastItem(),
                ]
            ]);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des factures',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher une facture spécifique
     * 
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $user = Auth::user();
            $agenceId = $user->agencePartenaire->idAgence ?? null;

            if (!$agenceId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucune agence associée'
                ], 404);
            }

            $facture = $this->factureService->getFacture($agenceId, $id);

            return response()->json([
                'success' => true,
                'message' => 'Facture récupérée avec succès',
                'data' => $facture
            ]);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Obtenir les statistiques de l'agence
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function statistiques(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();
            $agenceId = $user->agencePartenaire->idAgence ?? null;

            if (!$agenceId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucune agence associée'
                ], 404);
            }

            $filters = [
                'date_debut' => $request->input('date_debut'),
                'date_fin' => $request->input('date_fin'),
            ];

            $stats = $this->factureService->getStatistics($agenceId, $filters);

            return response()->json([
                'success' => true,
                'message' => 'Statistiques récupérées avec succès',
                'data' => $stats
            ]);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Télécharger le PDF d'une facture
     * 
     * @param int $factureId
     * @return mixed
     */
    public function downloadFactureAgence(int $factureId)
    {
        try {
            $user = Auth::user();
            $agenceId = $user->agencePartenaire->idAgence ?? null;

            if (!$agenceId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucune agence associée'
                ], 404);
            }

            $facture = $this->factureService->getFacture($agenceId, $factureId);
            
            return $this->factureService->downloadFacture($facture);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du téléchargement de la facture',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Télécharger une facture pour un client (avec token)
     * 
     * @param int $factureId
     * @param string $token
     * @return mixed
     */
    public function download_factureclient(int $factureId, string $token)
    {
        try {
            // Récupérer la facture
            $facture = Facture::with([
                'reservation.chambre.hotel',
                'reservation.services.service',
                'reservation.client'
            ])->findOrFail($factureId);

            // Vérifier le token de sécurité
            $expectedToken = md5($facture->facture_id . $facture->reservation->client->email);
            
            if ($token !== $expectedToken) {
                abort(403, 'Token invalide');
            }

            // Générer le PDF
            $pdf = Pdf::loadView('pdf.factureClient_Agence', [
                'facture' => $facture,
                'reservation' => $facture->reservation,
                'client' => $facture->reservation->client,
            ]);

            return $pdf->download('facture-' . $facture->numero_facture . '.pdf');

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du téléchargement',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Régénérer le PDF d'une facture
     * 
     * @param int $factureId
     * @return JsonResponse
     */
    public function regenerate(int $factureId): JsonResponse
    {
        try {
            $user = Auth::user();
            $agenceId = $user->agencePartenaire->idAgence ?? null;

            if (!$agenceId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucune agence associée'
                ], 403);
            }

            $facture = $this->factureService->getFacture($agenceId, $factureId);

            // Régénérer le PDF
            $pdfPath = $this->pdfService->regenerate($facture);

            return response()->json([
                'success' => true,
                'message' => 'PDF régénéré avec succès',
                'pdf_url' => asset('storage/' . $pdfPath)
            ]);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la régénération',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Exporter les factures en CSV
     * 
     * @param Request $request
     * @return mixed
     */
    public function exportCSV(Request $request)
    {
        try {
            $user = Auth::user();
            $agenceId = $user->agencePartenaire->idAgence ?? null;

            if (!$agenceId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucune agence associée'
                ], 404);
            }

            $filters = [
                'statut' => $request->input('statut'),
                'date_debut' => $request->input('date_debut'),
                'date_fin' => $request->input('date_fin'),
            ];

            $export = $this->factureService->exportToCSV($agenceId, $filters);
            
            $filename = 'factures_agence_' . date('Y-m-d_His') . '.csv';
            
            $callback = function() use ($export) {
                $file = fopen('php://output', 'w');
                
                // UTF-8 BOM pour Excel
                fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));
                
                // En-têtes
                if (!empty($export['data'])) {
                    $headers = array_keys($export['data'][0]);
                    fputcsv($file, $headers, ';');
                    
                    // Données
                    foreach ($export['data'] as $row) {
                        fputcsv($file, $row, ';');
                    }
                }
                
                fclose($file);
            };

            return Response::stream($callback, 200, [
                'Content-Type' => 'text/csv; charset=UTF-8',
                'Content-Disposition' => "attachment; filename={$filename}",
            ]);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'export',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
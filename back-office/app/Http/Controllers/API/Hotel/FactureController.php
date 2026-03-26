<?php

namespace App\Http\Controllers\API\Hotel;

use App\Http\Controllers\Controller;
use App\Services\Facture\HotelFactureService;
use App\Models\Facture;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Exception;

/**
 * Controller pour les factures Hotel
 * Utilise le nouveau HotelFactureService unifié
 */
class FactureController extends Controller
{
    public function __construct(
        private readonly HotelFactureService $factureService
    ) {}

    /**
     * Lister les factures de l'hôtel
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();
            $hotelId = $user->hotel->idHotel ?? null;

            if (!$hotelId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucun hôtel associé'
                ], 404);
            }

            $perPage = $request->input('per_page', 15);
            $filters = [
                'search' => $request->input('search'),
                'statut' => $request->input('statut'),
                'nature' => $request->input('nature'),
                'date_debut' => $request->input('date_debut'),
                'date_fin' => $request->input('date_fin'),
            ];

            $factures = $this->factureService->listFactures($hotelId, $perPage, $filters);

            return response()->json([
                'success' => true,
                'data' => $factures->items(),
                'pagination' => [
                    'current_page' => $factures->currentPage(),
                    'last_page' => $factures->lastPage(),
                    'per_page' => $factures->perPage(),
                    'total' => $factures->total(),
                    'from' => $factures->firstItem(),
                    'to' => $factures->lastItem(),
                ],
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
     * Résumé des factures avec statistiques
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function summary(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();
            $hotelId = $user->hotel->idHotel ?? null;

            if (!$hotelId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucun hôtel associé'
                ], 404);
            }

            $filters = [
                'date_debut' => $request->input('date_debut'),
                'date_fin' => $request->input('date_fin'),
            ];

            $summary = $this->factureService->summary($hotelId, $filters);

            return response()->json([
                'success' => true,
                'data' => $summary
            ]);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération du résumé',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Télécharger une facture par réservation
     * 
     * @param int $reservationId
     * @return mixed
     */
    public function downloadByReservation(int $reservationId)
    {
        try {
            return $this->factureService->downloadByReservation($reservationId);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Facture introuvable',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Télécharger une facture par réservation et nature
     * 
     * @param int $reservationId
     * @param string $nature
     * @return mixed
     */
   /* public function downloadByNature(int $reservationId, string $nature)
    {
        try {
            return $this->factureService->downloadByReservation($reservationId, $nature);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Facture introuvable',
                'error' => $e->getMessage()
            ], 404);
        }
    }*/

    /**
     * Enregistrer un paiement
     * 
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function storePaiement(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'montant' => 'required|numeric|min:0.01',
            'methode' => 'required|string|in:espèces,carte,virement,stripe',
            'transaction_ref' => 'nullable|string',
        ]);

        try {
            $user = Auth::user();
            $hotelId = $user->hotel->idHotel ?? null;

            if (!$hotelId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucun hôtel associé'
                ], 404);
            }

            $facture = $this->factureService->getFacture($hotelId, $id);

            $result = $this->factureService->storePaiement($facture, [
                'montant' => $request->montant,
                'methode' => $request->methode,
                'transaction_ref' => $request->transaction_ref,
                'meta' => $request->meta,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Paiement enregistré avec succès',
                'paiement' => $result['paiement'],
                'facture' => $result['facture']
            ]);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'enregistrement du paiement',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Télécharger directement une facture par son ID
     * 
     * @param int $id
     * @return mixed
     */
    public function download(int $id)
    {
        try {
            $user = Auth::user();
            $hotelId = $user->hotel->idHotel ?? null;

            if (!$hotelId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucun hôtel associé'
                ], 404);
            }

            $facture = $this->factureService->getFacture($hotelId, $id);
            
            return $this->factureService->downloadFacture($facture);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Facture introuvable',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Obtenir les statistiques de factures
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function statistics(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();
            $hotelId = $user->hotel->idHotel ?? null;

            if (!$hotelId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucun hôtel associé'
                ], 404);
            }

            $filters = [
                'date_debut' => $request->input('date_debut'),
                'date_fin' => $request->input('date_fin'),
            ];

            $stats = $this->factureService->getStatistics($hotelId, $filters);

            return response()->json([
                'success' => true,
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
}
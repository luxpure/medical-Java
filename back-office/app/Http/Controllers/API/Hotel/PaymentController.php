<?php

namespace App\Http\Controllers\API\Hotel;

use App\Http\Controllers\Controller;
use App\Http\Requests\Hotel\CreateManualPaymentRequest;
use App\Http\Requests\Hotel\RefundPaymentRequest;
use App\Http\Resources\Hotel\PaymentResource;
use App\Models\Paiement;
use App\Models\Facture;
use App\Services\Hotel\PaymentManagementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function __construct(
        private readonly PaymentManagementService $paymentService
    ) {}

    /**
     * Liste paginée des paiements
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'per_page' => 'nullable|integer|min:5|max:100',
            'search' => 'nullable|string|max:255',
            'statut' => 'nullable|in:en_attente,réussi,échoué,remboursé'
        ]);

        $hotelId = $request->user()->hotel->idHotel;

        if (!$hotelId) {
            return response()->json([
                'message' => 'Aucun hôtel associé à cet utilisateur'
            ], 403);
        }

        $payments = $this->paymentService->getPayments(
            $hotelId,
            $validated['per_page'] ?? 10,
            $validated['search'] ?? null,
            $validated['statut'] ?? null
        );

        return response()->json([
            'data' => PaymentResource::collection($payments->items()),
            'pagination' => [
                'current_page' => $payments->currentPage(),
                'last_page' => $payments->lastPage(),
                'per_page' => $payments->perPage(),
                'total' => $payments->total(),
                'from' => $payments->firstItem(),
                'to' => $payments->lastItem(),
            ],
        ]);
    }

    /**
     * Télécharger le reçu PDF
     */
    public function downloadRecu(int $paiementId)
    {
        $paiement = Paiement::with([
                'facture.reservation.chambre.hotel',
                'facture.reservation.client'
            ])
            ->findOrFail($paiementId);


        try {
            return $this->paymentService->downloadRecu($paiement);
        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Créer un paiement manuel
     */
    public function createManual(CreateManualPaymentRequest $request): JsonResponse
    {
        $facture = Facture::findOrFail($request->validated('facture_id'));

        try {
            $paiement = $this->paymentService->createManualPayment(
                $facture,
                $request->validated()
            );

            return response()->json([
                'message' => 'Paiement enregistré avec succès',
                'data' => new PaymentResource($paiement)
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de la création du paiement',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Statistiques des paiements
     */
    public function stats(Request $request): JsonResponse
    {
        $hotelId = $request->user()->hotel->idHotel;

        if (!$hotelId) {
            return response()->json([
                'message' => 'Aucun hôtel associé à cet utilisateur'
            ], 403);
        }

        $stats = $this->paymentService->getPaymentStats($hotelId);

        return response()->json([
            'data' => $stats
        ]);
    }

    /**
     * Détails d'un paiement
     */
    public function show(int $paiementId): JsonResponse
    {
        $paiement = Paiement::with([
                'facture.reservation.client',
                'facture.reservation.chambre'
            ])
            ->findOrFail($paiementId);

        $this->authorize('view', $paiement);

        return response()->json([
            'data' => new PaymentResource($paiement)
        ]);
    }
}
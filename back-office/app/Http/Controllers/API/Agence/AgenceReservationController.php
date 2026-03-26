<?php

namespace App\Http\Controllers\API\Agence;

use App\Http\Controllers\Controller;
use App\Http\Requests\Agence\CreateReservationRequest;
use App\Services\Reservation\AgenceReservationService;
use App\Http\Resources\ReservationResource;
use App\Models\Reservation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Exception;

class AgenceReservationController extends Controller
{
    public function __construct(
        private readonly AgenceReservationService $reservationService
    ) {}

    /**
     * ✅ CORRECTION: Créer une réservation complète
     * RETOURNE TOUTES LES MÉTADONNÉES (factureId, numeroFacture, etc.)
     * 
     * @param CreateReservationRequest $request
     * @return JsonResponse
     */
    public function create(CreateReservationRequest $request): JsonResponse
    {
        try {
            $validated = $request->validated();
            $user = Auth::user();

            $agenceId = $user->agencePartenaire->idAgence ?? null;

            if (!$agenceId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucune agence associée'
                ], 404);
            }

            // Préparer les données pour le nouveau service
            $data = [
                'client' => array_merge($validated['client'], [
                    'agence_id' => $agenceId,
                ]),
                'reservation' => array_merge($validated['reservation'], [
                    'idAgence' => $agenceId,
                ]),
                'payment' => $validated['payment'],
                'facture' => array_merge($validated['facture'] ?? [], [
                    'idAgence' => $agenceId,
                ]),
                'services' => $validated['services'] ?? [],
                'historique' => $validated['historique'] ?? [],
            ];

            // ✅ CORRECTION: Le service retourne un ARRAY, pas un objet Reservation
            $result = $this->reservationService->create($data);
            
            // ✅ RETOURNER LES MÉTADONNÉES COMPLÈTES AU FRONTEND
            return response()->json([
                'success' => true,
                'message' => 'Réservation créée avec succès',
                'data' => $result, // ✅ Retourner le résultat complet
                'metadata' => [ // ✅ Également en format metadata pour compatibilité frontend
                    'reservationId' => $result['reservation_id'],
                    'factureId' => $result['facture_id'],
                    'numeroFacture' => $result['numero_facture'],
                    'reference' => $result['reference'],
                    'pdfUrl' => $result['pdf_url'],
                    'confirmationDate' => $result['date_confirmation'],
                ],
            ], 201);

        } catch (Exception $e) {
            Log::error('Erreur création réservation agence', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'client_email' => $request->input('client.email'),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de la réservation',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Lister les réservations de l'agence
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
                    'message' => 'Aucune agence associée à cet utilisateur'
                ], 404);
            }

            $filters = [
                'status' => $request->get('status'),
                'search' => $request->get('search'),
                'date_debut' => $request->get('date_debut'),
                'date_fin' => $request->get('date_fin'),
            ];

            $perPage = $request->get('per_page', 15);
            $reservations = $this->reservationService->list($agenceId, $perPage, $filters);

            return response()->json([
                'success' => true,
                'data' => ReservationResource::collection($reservations->items()),
                'pagination' => [
                    'current_page' => $reservations->currentPage(),
                    'last_page' => $reservations->lastPage(),
                    'per_page' => $reservations->perPage(),
                    'total' => $reservations->total(),
                    'from' => $reservations->firstItem(),
                    'to' => $reservations->lastItem(),
                ]
            ]);

        } catch (Exception $e) {
            Log::error('Erreur listing réservations agence', [
                'error' => $e->getMessage(),
                'agence_id' => $agenceId ?? null,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des réservations'
            ], 500);
        }
    }

    /**
     * Récupérer une réservation
     * 
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $reservation = Reservation::with([
                'client',
                'chambre',
                'chambre.typeChambre',
                'chambre.hotel',
                'services',
                'factures',
                'factures.paiements',
                'paiements',
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => new ReservationResource($reservation),
            ]);

        } catch (Exception $e) {
            Log::error('Erreur récupération réservation agence', [
                'reservation_id' => $id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Réservation non trouvée',
            ], 404);
        }
    }

    /**
     * Mettre à jour le statut d'une réservation
     * 
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'statut' => 'required|in:en_attente,confirmée,check-in,check-out,annulée',
        ]);

        try {
            $reservation = $this->reservationService->updateStatus(
                $id,
                $request->statut
            );

            return response()->json([
                'success' => true,
                'message' => 'Statut mis à jour avec succès',
                'data' => new ReservationResource($reservation),
            ]);

        } catch (Exception $e) {
            Log::error('Erreur changement statut réservation agence', [
                'reservation_id' => $id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Enregistrer un paiement supplémentaire
     * 
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function enregistrerPaiement(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'montant' => 'required|numeric|min:0.01',
            'methode' => 'nullable|in:stripe,carte,espèces',
            'transaction_ref' => 'nullable|string',
        ]);

        try {
            $reservation = $this->reservationService->enregistrerPaiement(
                $id,
                $request->montant,
                [
                    'methode' => $request->methode ?? 'stripe',
                    'transaction_ref' => $request->transaction_ref,
                ]
            );

            return response()->json([
                'success' => true,
                'message' => 'Paiement enregistré avec succès',
                'data' => new ReservationResource($reservation),
            ]);

        } catch (Exception $e) {
            Log::error('Erreur enregistrement paiement agence', [
                'reservation_id' => $id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Annuler une réservation
     * 
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function cancel(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'raison' => 'nullable|string|max:500',
        ]);

        try {
            $reservation = $this->reservationService->cancel(
                $id,
                $request->raison
            );

            return response()->json([
                'success' => true,
                'message' => 'Réservation annulée avec succès',
                'data' => new ReservationResource($reservation),
            ]);

        } catch (Exception $e) {
            Log::error('Erreur annulation réservation agence', [
                'reservation_id' => $id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Récupérer les chambres disponibles (toutes agences confondues)
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function availableChambres(Request $request): JsonResponse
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
                'hotel_id' => $request->get('hotel_id'),
                'date_debut' => $request->get('date_debut'),
                'date_fin' => $request->get('date_fin'),
            ];

            $chambres = $this->reservationService->getAvailableChambres($agenceId, $filters);

            return response()->json([
                'success' => true,
                'data' => $chambres,
            ]);

        } catch (Exception $e) {
            Log::error('Erreur récupération chambres disponibles agence', [
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Impossible de récupérer les chambres',
            ], 500);
        }
    }

    /**
     * Récupérer les statistiques des réservations de l'agence
     * 
     * @return JsonResponse
     */
    public function statistics(): JsonResponse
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

            $stats = [
                'total' => Reservation::where('idAgence', $agenceId)->count(),
                'en_attente' => Reservation::where('idAgence', $agenceId)->where('statut', 'en_attente')->count(),
                'confirmees' => Reservation::where('idAgence', $agenceId)->where('statut', 'confirmée')->count(),
                'check_in' => Reservation::where('idAgence', $agenceId)->where('statut', 'check-in')->count(),
                'check_out' => Reservation::where('idAgence', $agenceId)->where('statut', 'check-out')->count(),
                'annulees' => Reservation::where('idAgence', $agenceId)->where('statut', 'annulée')->count(),
                'revenu_total' => Reservation::where('idAgence', $agenceId)->sum('montant_ttc'),
                'revenu_mois' => Reservation::where('idAgence', $agenceId)
                    ->whereMonth('created_at', now()->month)
                    ->sum('montant_ttc'),
            ];

            return response()->json([
                'success' => true,
                'data' => $stats,
            ]);

        } catch (Exception $e) {
            Log::error('Erreur statistiques réservations agence', [
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Impossible de récupérer les statistiques',
            ], 500);
        }
    }
}
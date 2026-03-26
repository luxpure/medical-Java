<?php

namespace App\Http\Controllers\API\Hotel;

use App\Http\Controllers\Controller;
use App\Services\Reservation\HotelReservationService;
use App\Http\Requests\Hotel\StoreReservationRequest;
use App\Http\Requests\Hotel\UpdateReservationRequest;
use App\Http\Requests\Hotel\ChangeStatusReservationRequest;
use App\Http\Resources\ReservationResource;
use App\Models\Reservation;
use App\Models\Chambre;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class ReservationController extends Controller
{
    public function __construct(
        private readonly HotelReservationService $reservationService,
    ) {}
    // ==========================================
    // GESTION RÉSERVATIONS INTERNES (ADMIN)
    // ==========================================

    /**
     * Lister toutes les réservations internes de l'hôtel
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
                    'message' => 'Aucun hôtel associé à cet utilisateur'
                ], 404);
            }

            $filters = [
                'status' => $request->get('status'),
                'search' => $request->get('search'),
                'date_debut' => $request->get('date_debut'),
                'date_fin' => $request->get('date_fin'),
            ];

            $perPage = $request->get('per_page', 15);
            $reservations = $this->reservationService->list($hotelId, $perPage, $filters);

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

        } catch (\Exception $e) {
            Log::error('Erreur listing réservations', [
                'error' => $e->getMessage(),
                'hotel_id' => $hotelId ?? null,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des réservations'
            ], 500);
        }
    }

    /**
     * Afficher une réservation spécifique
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
                'factures', 
                'paiements',
                'extras',
                'services'
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => new ReservationResource($reservation)
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur récupération réservation', [
                'reservation_id' => $id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Réservation introuvable'
            ], 404);
        }
    }

    /**
     * Créer une nouvelle réservation interne
     * 
     * @param StoreReservationRequest $request
     * @return JsonResponse
     */
    public function store(StoreReservationRequest $request): JsonResponse
    {
        try {
            $validated = $request->validated();

            // Préparer les données pour le nouveau service
            $data = [
                'client' => [
                    'email' => $validated['email'],
                    'prenom' => $validated['prenom'],
                    'nom' => $validated['nom'],
                    'telephone' => $validated['telephone'],
                    'date_naissance' => $validated['date_naissance'] ?? null,
                    'CNI' => $validated['CNI'] ?? null,
                    'type_document' => $validated['type_document'] ?? 'CNI',
                    'adresse' => $validated['adresse'] ?? null,
                    'ville' => $validated['ville'] ?? null,
                    'pays' => $validated['pays'] ?? 'Maroc',
                    'notes' => $validated['notes'] ?? null,
                ],
                'reservation' => [
                    'date_debut' => $validated['date_debut'],
                    'date_fin' => $validated['date_fin'],
                    'nombre_personnes' => $validated['nombre_personnes'],
                    'notes' => $validated['notes'] ?? null,
                ],
                'chambre_id' => $validated['chambre_id'],
                'source' => 'interne',
                'services' => $validated['services'] ?? [],
            ];

            $reservation = $this->reservationService->create($data);

            return response()->json([
                'success' => true,
                'message' => 'Réservation interne créée avec succès',
                'data' => new ReservationResource($reservation)
            ], 201);

        } catch (\Exception $e) {
            Log::error('Erreur création réservation interne', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Impossible de créer la réservation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mettre à jour une réservation interne
     * 
     * @param UpdateReservationRequest $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(UpdateReservationRequest $request, int $id): JsonResponse
    {
        try {
            $reservation = Reservation::findOrFail($id);
            $validated = $request->validated();

            // Mise à jour directe du modèle pour les champs simples
            $reservation->update([
                'date_debut' => $validated['date_debut'] ?? $reservation->date_debut,
                'date_fin' => $validated['date_fin'] ?? $reservation->date_fin,
                'nombre_personnes' => $validated['nombre_personnes'] ?? $reservation->nombre_personnes,
                'notes' => $validated['notes'] ?? $reservation->notes,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Réservation mise à jour avec succès',
                'data' => new ReservationResource($reservation->fresh(['chambre', 'client', 'factures']))
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur mise à jour réservation', [
                'reservation_id' => $id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Impossible de mettre à jour la réservation'
            ], 500);
        }
    }

    /**
     * Supprimer une réservation
     * 
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $reservation = Reservation::findOrFail($id);
            
            // Utiliser la méthode cancel du service pour une suppression propre
            $this->reservationService->cancel($id, 'Suppression par l\'administrateur');

            return response()->json([
                'success' => true,
                'message' => 'Réservation annulée avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur suppression réservation', [
                'reservation_id' => $id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Impossible de supprimer la réservation'
            ], 500);
        }
    }

    // ==========================================
    // GESTION DES STATUTS
    // ==========================================

    /**
     * Changer le statut d'une réservation
     * 
     * @param ChangeStatusReservationRequest $request
     * @param int $id
     * @return JsonResponse
     */
    public function changeStatus(ChangeStatusReservationRequest $request, int $id): JsonResponse
    {
        try {
            $reservation = $this->reservationService->updateStatus(
                $id, 
                $request->validated()['statut']
            );

            return response()->json([
                'success' => true,
                'message' => 'Statut de la réservation mis à jour avec succès',
                'data' => new ReservationResource($reservation)
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur changement statut réservation', [
                'reservation_id' => $id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    // ==========================================
    // GESTION DES PAIEMENTS
    // ==========================================

    /**
     * Enregistrer un paiement pour une réservation
     * 
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function enregistrerPaiement(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'montant' => 'required|numeric|min:0.01',
            'methode' => 'nullable|in:espèces,carte,virement',
            'transaction_ref' => 'nullable|string|max:255',
        ]);

        try {
            $reservation = $this->reservationService->enregistrerPaiement(
                $id, 
                $request->montant,
                [
                    'methode' => $request->methode ?? 'espèces',
                    'transaction_ref' => $request->transaction_ref,
                ]
            );

            return response()->json([
                'success' => true,
                'message' => 'Paiement enregistré avec succès',
                'data' => new ReservationResource($reservation)
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur enregistrement paiement', [
                'reservation_id' => $id,
                'montant' => $request->montant,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    // ==========================================
    // CHAMBRES DISPONIBLES
    // ==========================================

    /**
     * Lister les chambres disponibles pour l'hôtel
     * 
     * @return JsonResponse
     */
        /**
     * Rechercher les chambres disponibles selon critères
     */
    public function availableChambres(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'date_debut' => 'required|date|after_or_equal:today',
            'date_fin' => 'required|date|after:date_debut',
            'nombre_personnes' => 'nullable|integer|min:1',
            'type_chambre' => 'nullable|exists:type_chambres,id',
            'budget_max' => 'nullable|numeric|min:0'
        ]);

        $hotelId = Auth::user()->hotel->idHotel;

        $data = $this->reservationService->getAvailableChambres($hotelId, $validated);

        return response()->json([
            'success' => true,
            'data' => $data,
            'message' => $data->count().' chambre(s) disponible(s)'
        ]);
    }

}
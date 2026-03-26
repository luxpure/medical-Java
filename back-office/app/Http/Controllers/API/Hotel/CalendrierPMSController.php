<?php

namespace App\Http\Controllers\API\Hotel;

use App\Http\Controllers\Controller;
use App\Services\Reservation\CalendrierPMSService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

/**
 * 📅 Controller Calendrier PMS
 * API pour le calendrier interactif de réservations
 */
class CalendrierPMSController extends Controller
{
    public function __construct(
        private readonly CalendrierPMSService $calendrierService
    ) {}

    /**
     * 🏨 Obtenir les types de chambres avec disponibilités
     * 
     * GET /api/hotel/calendrier/room-types
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function getRoomTypes(Request $request): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId();

            $roomTypes = $this->calendrierService->getRoomTypes($hotelId,);

            return response()->json([
                'success' => true,
                'data' => $roomTypes
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur récupération types chambres', [
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des types de chambres'
            ], 500);
        }
    }

    /**
     * 🏠 Obtenir les chambres par type
     * 
     * GET /api/hotel/calendrier/chambres
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function getChambres(Request $request): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId();

            // Récupération des filtres et des dates depuis la requête URL
            $chambres = $this->calendrierService->getChambres(
                $hotelId,
                $request->query('type_filter'),
                $request->query('date_debut'), // Nouvelle donnée
                $request->query('date_fin')    // Nouvelle donnée
            );

            return response()->json([
                'success' => true,
                'data' => $chambres
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur récupération chambres', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des chambres'
            ], 500);
        }
    }

    /**
     * 📋 Obtenir les réservations pour le calendrier
     * 
     * GET /api/hotel/calendrier/reservations
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function getReservations(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'date_debut' => 'required|date',
                'date_fin' => 'required|date|after:date_debut',
                'type_filter' => 'nullable|string'
            ]);

            $hotelId = $this->getHotelId();

            $reservations = $this->calendrierService->getReservations(
                $hotelId,
                $validated['date_debut'],
                $validated['date_fin'],
                $validated['type_filter'] ?? null
            );

            return response()->json([
                'success' => true,
                'data' => $reservations
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);

        } catch (\Exception $e) {
            Log::error('Erreur récupération réservations', [
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des réservations'
            ], 500);
        }
    }

    /**
     * 🆕 Créer une nouvelle réservation
     * 
     * POST /api/hotel/calendrier/reservations
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function createReservation(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                // Client
                'client_id' => 'nullable|exists:clients,client_id',
                'nom' => 'required_without:client_id|string|max:255',
                'prenom' => 'required_without:client_id|string|max:255',
                'email' => 'required_without:client_id|email|max:255',
                'telephone' => 'required_without:client_id|string|max:20',

                // Réservation
                'chambre_id' => 'required|exists:chambres,chambre_id',
                'date_arrivee' => 'required|date|after_or_equal:today',
                'date_depart' => 'required|date|after:date_arrivee',
                'nombre_adultes' => 'required|integer|min:1|max:10',
                'nombre_enfants' => 'nullable|integer|min:0|max:10',
                'pension' => 'nullable|string|in:Aucun,Petit déjeuner,Demi-pension,Pension complète',

                // Paiement
                'remise' => 'nullable|numeric|min:0',
                'etat_paiement' => 'required|string|in:Non payé,Acompte,Payé',
                'methode_paiement' => 'required_if:etat_paiement,Acompte,Payé|string|in:Espèces,Carte bancaire,Virement,Chèque',

                // Optionnel
                'notes' => 'nullable|string|max:1000',
                'services' => 'nullable|array'
            ]);

            $hotelId = $this->getHotelId();

            $reservation = $this->calendrierService->createReservation(
                $hotelId,
                $validated
            );

            return response()->json([
                'success' => true,
                'message' => 'Réservation créée avec succès',
                'data' => [
                    'reservation_id' => $reservation->reservation_id,
                    'reference' => $reservation->reference,
                    'statut' => $reservation->statut,
                    'montant_total' => $reservation->montant_ttc,
                    'montant_paye' => $reservation->montant_paye,
                    'montant_restant' => $reservation->montant_restant
                ]
            ], 201);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);

        } catch (\Exception $e) {
            Log::error('Erreur création réservation calendrier', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * 👥 Rechercher des clients existants
     * 
     * GET /api/hotel/calendrier/clients/search
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function searchClients(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'search' => 'required|string|min:2'
            ]);

            $hotelId = $this->getHotelId();

            $clients = $this->calendrierService->searchClients(
                $hotelId,
                $validated['search']
            );

            return response()->json([
                'success' => true,
                'data' => $clients
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Le terme de recherche doit contenir au moins 2 caractères',
                'errors' => $e->errors()
            ], 422);

        } catch (\Exception $e) {
            Log::error('Erreur recherche clients', [
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la recherche'
            ], 500);
        }
    }

    /**
     * 🔑 Récupérer l'ID de l'hôtel de l'utilisateur connecté
     * 
     * @return int
     * @throws \Exception
     */
    private function getHotelId(): int
    {
        $user = Auth::user();

        if (!$user) {
            throw new \Exception('Utilisateur non authentifié');
        }

        // Récupérer l'hôtel via la relation hotel
        $hotel = $user->hotel;

        if (!$hotel) {
            throw new \Exception('Aucun hôtel associé à cet utilisateur');
        }

        return $hotel->idHotel;
    }
}
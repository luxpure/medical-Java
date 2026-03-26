<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Services\Reservation\ClientReservationService;
use App\Services\HotelBookingEngineService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Exception;

class BookingEngineController extends Controller
{
    public function __construct(
        private ClientReservationService $reservationService,
        private HotelBookingEngineService $hotelBookingService
    ) {}

    /**
     * Récupérer les informations de base de l'hôtel
     * GET /api/public/booking-engine/hotels/{slug}/basic-info
     */
    public function getHotelBasicInfo(string $slug): JsonResponse
    {
        try {
            $result = $this->hotelBookingService->getHotelCompleteInfo($slug);
            $statusCode = $result['success'] ? 200 : 404;
            
            return response()->json($result, $statusCode);
            
        } catch (Exception $e) {
            Log::error('Erreur récupération infos hôtel', [
                'slug' => $slug,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur serveur'
            ], 500);
        }
    }

    /**
     * Récupérer les chambres disponibles avec tarification
     * GET /api/public/booking-engine/hotels/{slug}/search
     */
    public function getHotelDetails(string $slug, Request $request): JsonResponse
    {
        $validated = $request->validate([
            'check_in' => 'required|date|after_or_equal:today',
            'check_out' => 'required|date|after:check_in',
            'adults' => 'required|integer|min:1|max:10',
            'children' => 'nullable|integer|min:0|max:10',
            'code_pays' => 'nullable|string|size:2',
        ]);

        try {
            $searchParams = [
                'check_in' => $validated['check_in'],
                'check_out' => $validated['check_out'],
                'adults' => $validated['adults'],
                'children' => $validated['children'] ?? 0,
                'code_pays' => $validated['code_pays'] ?? 'MA',
            ];

            $result = $this->hotelBookingService->getHotelDetails($slug, $searchParams);

            if (!$result['success']) {
                return response()->json($result, 404);
            }

            return response()->json($result);

        } catch (Exception $e) {
            Log::error('Erreur recherche chambres', [
                'slug' => $slug,
                'params' => $request->all(),
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la recherche'
            ], 500);
        }
    }

    /**
     * Créer une réservation
     * POST /api/public/booking-engine/reservations
     */
    public function createReservation(Request $request): JsonResponse
    {
        $paymentMethod = $request->input('payment.payment_method', 'stripe');
        
        // Règles de validation de base
        $rules = [
            'chambre_id' => 'required|exists:chambres,chambre_id',
            
            'dates.check_in' => 'required|date|after_or_equal:today',
            'dates.check_out' => 'required|date|after:dates.check_in',
            
            'guests.adults' => 'required|integer|min:1|max:10',
            'guests.children' => 'nullable|integer|min:0|max:10',
            
            'client.email' => 'required|email|max:255',
            'client.prenom' => 'required|string|max:100',
            'client.nom' => 'required|string|max:100',
            'client.telephone' => 'required|string|max:20',
            'client.pays' => 'nullable|string|size:2',
            'client.date_naissance' => 'nullable|date|before:today',
            'client.type_document' => 'nullable|in:passport,CNI,carte_sejour',
            'client.document_number' => 'nullable|string|max:50',
            
            'payment.payment_method' => 'required|in:stripe,pay_at_hotel',
            'payment.amount' => 'required|numeric|min:0',
            'payment.currency' => 'nullable|string|size:3',
            'payment.status' => 'required|in:réussi,en_attente',
            
            'services' => 'nullable|array',
            'services.*.service_id' => 'required_with:services|exists:services,service_id',
            'services.*.quantity' => 'required_with:services|integer|min:1',
            'services.*.unit_price' => 'required_with:services|numeric|min:0',
            
            'notes' => 'nullable|string|max:1000',
        ];

        // Validation spécifique selon le mode de paiement
        if ($paymentMethod === 'stripe') {
            $rules['payment.payment_intent_id'] = 'required|string';
            $rules['payment.charge_id'] = 'nullable|string';
            $rules['payment.receipt_url'] = 'nullable|url';
        } else {
            $rules['payment.payment_intent_id'] = 'nullable';
            $rules['payment.pay_at_hotel'] = 'nullable|boolean';
            $rules['payment.payment_note'] = 'nullable|string';
        }

        $validated = $request->validate($rules);

        try {
            $result = $this->reservationService->create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Réservation créée avec succès',
                'data' => $result,
            ], 201);

        } catch (Exception $e) {
            Log::error('Erreur création réservation', [
                'chambre_id' => $request->chambre_id,
                'client_email' => $request->input('client.email'),
                'payment_method' => $paymentMethod,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de la réservation',
                'error' => config('app.debug') ? $e->getMessage() : 'Une erreur est survenue'
            ], 500);
        }
    }
}
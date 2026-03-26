<?php

namespace App\Http\Controllers\API\Public;

use App\Http\Controllers\Controller;
use App\Services\Payment_Agence\StripeService;
use App\Services\Reservation\Helpers\PricingCalculatorService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

/**
 * Controller pour les paiements du booking engine (B2C)
 * ✅ RÉUTILISE exactement les mêmes services que l'agence
 */
class BookingPaymentController extends Controller
{
    public function __construct(
        private readonly StripeService $stripeService,
        private readonly PricingCalculatorService $pricingService
    ) {}

    /**
     * 🔥 Créer un Payment Intent pour client B2C
     * ✅ IDENTIQUE à l'agence mais sans idAgence
     * 
     * POST /api/booking/payment/create-intent
     */
    public function createPaymentIntent(Request $request): JsonResponse
    {
        $request->validate([
            'amount' => 'required|numeric|min:1',
            'currency' => 'required|string|in:mad,eur,usd',
            'customer_email' => 'required|email',
            'customer_name' => 'nullable|string',
            'chambre_id' => 'required|integer|exists:chambres,chambre_id',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after:date_debut',
            'services' => 'nullable|array',
            'metadata' => 'nullable|array',
        ]);

        try {
            // ✅ Extraire l'idempotency key du header (comme l'agence)
            $idempotencyKey = $request->header('X-Idempotency-Key');

            // Préparer les métadonnées (IDENTIQUE agence)
            $metadata = array_merge([
                'booking_engine' => 'true',
                'customer_email' => $request->customer_email,
                'customer_name' => $request->customer_name,
                'chambre_id' => $request->chambre_id,
                'check_in' => $request->date_debut,
                'check_out' => $request->date_fin,
            ], $request->metadata ?? []);

            // ✅ Créer le Payment Intent via StripeService (MÊME SERVICE que l'agence)
            $paymentIntent = $this->stripeService->createPaymentIntent([
                'amount' => $request->amount, // En centimes
                'client_email' => $request->customer_email,
                'chambre_id' => $request->chambre_id,
                'description' => "Réservation chambre #{$request->chambre_id} - {$request->customer_name}",
                'idempotency_key' => $idempotencyKey,
            ]);
            // ✅ Réponse IDENTIQUE à l'agence
            return response()->json([
                'success' => true,
                'client_secret' => $paymentIntent['client_secret'],
                'payment_intent_id' => $paymentIntent['payment_intent_id'],
                'amount' => $request->amount,
                'currency' => strtoupper($request->currency),
            ]);

        } catch (\Exception $e) {
            Log::error('❌ Erreur création Payment Intent B2C', [
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du paiement',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * 🔍 Vérifier le statut d'un Payment Intent
     * ✅ IDENTIQUE à l'agence
     * 
     * GET /api/booking/payment/status/{paymentIntentId}
     */
    public function checkPaymentStatus(string $paymentIntentId): JsonResponse
    {
        try {
            // ✅ Utiliser StripeService (MÊME SERVICE que l'agence)
            $paymentIntent = $this->stripeService->verifyPaymentIntent($paymentIntentId);

            return response()->json([
                'success' => true,
                'status' => $paymentIntent['status'],
                'amount' => $paymentIntent['amount'],
                'currency' => strtoupper($paymentIntent['currency']),
                'payment_method' => $paymentIntent['payment_method'],
            ]);

        } catch (\Exception $e) {
            Log::error('❌ Erreur vérification Payment Intent B2C', [
                'payment_intent_id' => $paymentIntentId,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Payment Intent introuvable',
                'error' => $e->getMessage(),
            ], 404);
        }
    }
}
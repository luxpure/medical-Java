<?php
// app/Http/Controllers/Api/Agence/PaymentAgenceController.php

namespace App\Http\Controllers\API\Agence;

use App\Http\Controllers\Controller;
use App\Http\Requests\CreatePaymentIntentRequest;
use App\Services\Payment_Agence\StripeService;
use App\Services\Agence\PricingCalculatorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Exception;

class PaymentAgenceController extends Controller
{
    protected $stripeService;
    protected $pricingService;

    public function __construct(
        StripeService $stripeService,
        PricingCalculatorService $pricingService
    ) {
        $this->stripeService = $stripeService;
        $this->pricingService = $pricingService;
    }

    public function createPaymentIntent(CreatePaymentIntentRequest $request): JsonResponse
    {
        try {
            $reservationData = $request->input('reservation');
            $clientData = $request->input('client');

            // ✅ SÉCURITÉ : Récupérer l'agence depuis l'utilisateur authentifié
            $user = Auth::user();
            $agenceId = $user->agencePartenaire->idAgence ?? null;

            // ✅ Injecter l'agence_id authentifié dans les données
            $reservationData['idAgence'] = $agenceId;
            // 1. Calculer le montant côté serveur
            $calculatedAmount = $this->pricingService->calculateReservationTotal($reservationData);

            // 2. Vérifier la cohérence
            $receivedAmount = $reservationData['montant_ttc'];
            if (abs($calculatedAmount - $receivedAmount) > 0.01) {
                return response()->json([
                    'error' => 'Montant invalide',
                    'calculated' => $calculatedAmount,
                    'received' => $receivedAmount,
                ], 400);
            }

            // 3. Créer le Payment Intent
            $paymentIntent = $this->stripeService->createPaymentIntent([
                'amount' => round($calculatedAmount * 100),
                'client_email' => $clientData['email'],
                'chambre_id' => $reservationData['chambre_id'],
                'agence_id' => $agenceId, // ✅ Agence authentifiée
                'temp_id' => uniqid('temp_'),
                'description' => "Réservation chambre #{$reservationData['chambre_id']}",
                'idempotency_key' => $request->header('X-Idempotency-Key'),
            ]);

            return response()->json([
                'success' => true,
                'client_secret' => $paymentIntent['client_secret'],
                'payment_intent_id' => $paymentIntent['payment_intent_id'],
                'amount' => $calculatedAmount,
                'agence_id' => $agenceId, // ✅ Retourner l'agence pour info
            ]);

        } catch (Exception $e) {
            Log::error('Erreur création Payment Intent', [
                'error' => $e->getMessage(),
                'user_id' => Auth::id(),
            ]);

            return response()->json([
                'error' => 'Erreur lors de la création du paiement',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Vérifier un Payment Intent
     * 
     * @param string $paymentIntentId
     * @return JsonResponse
     */
    public function verifyPaymentIntent(string $paymentIntentId): JsonResponse
    {
        try {
            $paymentIntent = $this->stripeService->verifyPaymentIntent($paymentIntentId);

            return response()->json([
                'success' => true,
                'payment' => $paymentIntent,
            ]);

        } catch (Exception $e) {
            return response()->json([
                'error' => 'Erreur lors de la vérification du paiement',
                'message' => $e->getMessage(),
            ], 400);
        }
    }
}
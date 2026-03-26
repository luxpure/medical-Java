<?php
// app/Services/StripeService.php

namespace App\Services\Payment_Agence;

use Stripe\Stripe;
use Stripe\PaymentIntent;
use Stripe\Refund;
use Illuminate\Support\Facades\Log;
use Exception;

class StripeService
{
    public function __construct()
    {
        Stripe::setApiKey(config('services.stripe.secret'));
    }

    /**
     * Créer un Payment Intent
     */
    public function createPaymentIntent(array $data): array
    {
        try {
            $paymentIntent = PaymentIntent::create([
                'amount' => $data['amount'], // En centimes
                'currency' => 'mad',
                'automatic_payment_methods' => [
                    'enabled' => true,
                ],
                'metadata' => [
                    'reservation_temp_id' => $data['temp_id'] ?? null,
                    'client_email' => $data['client_email'] ?? null,
                    'chambre_id' => $data['chambre_id'] ?? null,
                ],
                'description' => $data['description'] ?? 'Réservation hôtel',
            ], [
                'idempotency_key' => $data['idempotency_key'] ?? null, // Prévenir les doublons
            ]);

            return [
                'client_secret' => $paymentIntent->client_secret,
                'payment_intent_id' => $paymentIntent->id,
            ];

        } catch (Exception $e) {
            Log::error('Erreur création Payment Intent', [
                'error' => $e->getMessage(),
                'data' => $data,
            ]);

            throw new Exception("Impossible de créer le paiement: " . $e->getMessage());
        }
    }

    /**
     * Vérifier un Payment Intent
     */
    public function verifyPaymentIntent(string $paymentIntentId): array
    {
        try {
            $paymentIntent = PaymentIntent::retrieve($paymentIntentId);

            // Vérifications de sécurité
            if ($paymentIntent->status !== 'succeeded') {
                throw new Exception("Le paiement n'est pas confirmé. Statut: {$paymentIntent->status}");
            }
            return [
                'id' => $paymentIntent->id,
                'amount' => $paymentIntent->amount / 100, // Convertir en MAD
                'currency' => $paymentIntent->currency,
                'status' => $paymentIntent->status,
                'payment_method' => $paymentIntent->payment_method,
                'created' => $paymentIntent->created,
                'metadata' => $paymentIntent->metadata->toArray(),
            ];

        } catch (Exception $e) {
            Log::error('Erreur vérification Payment Intent', [
                'payment_intent_id' => $paymentIntentId,
                'error' => $e->getMessage(),
            ]);

            throw new Exception("Impossible de vérifier le paiement: " . $e->getMessage());
        }
    }

    /**
     * Rembourser un paiement
     */
    public function refundPayment(string $paymentIntentId, ?string $reason = null): array
    {
        try {
            $refund = Refund::create([
                'payment_intent' => $paymentIntentId,
                'reason' => $reason ?? 'requested_by_customer',
            ]);

            Log::warning('Remboursement effectué', [
                'payment_intent_id' => $paymentIntentId,
                'refund_id' => $refund->id,
                'reason' => $reason,
            ]);

            return [
                'refund_id' => $refund->id,
                'status' => $refund->status,
                'amount' => $refund->amount / 100,
            ];

        } catch (Exception $e) {
            Log::error('Erreur remboursement', [
                'payment_intent_id' => $paymentIntentId,
                'error' => $e->getMessage(),
            ]);

            throw new Exception("Erreur lors du remboursement: " . $e->getMessage());
        }
    }

    /**
     * Vérifier qu'un paiement n'a pas déjà été utilisé
     */
    public function isPaymentAlreadyUsed(string $paymentIntentId): bool
    {
        return \App\Models\Reservation::where('stripe_payment_intent_id', $paymentIntentId)
            ->exists();
    }
}
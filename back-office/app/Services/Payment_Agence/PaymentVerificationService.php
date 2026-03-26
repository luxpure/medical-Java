<?php
// app/Services/PaymentVerificationService.php

namespace App\Services\Payment_Agence;

use App\Services\Reservation\Helpers\PricingCalculatorService; // ✅ Votre service
use Exception;
use Illuminate\Support\Facades\Log;

class PaymentVerificationService
{
    protected $stripeService;
    protected $pricingService; // ✅ Votre service

    public function __construct(
        StripeService $stripeService,
        PricingCalculatorService $pricingService 
    ) {
        $this->stripeService = $stripeService;
        $this->pricingService = $pricingService;
    }

    public function verifyPayment(array $paymentData, array $reservationData): array
    {
        // 1. Vérifier le Payment Intent
        $paymentIntent = $this->stripeService->verifyPaymentIntent(
            $paymentData['payment_intent_id']
        );

        // 2. Vérifier unicité
        if ($this->stripeService->isPaymentAlreadyUsed($paymentData['payment_intent_id'])) {
            throw new Exception("Ce paiement a déjà été utilisé");
        }

        // 3. ✅ Recalculer avec VOTRE service
        $calculatedTotal = $this->pricingService->calculateReservationTotal($reservationData);

        // 4. Vérifier montant
        $paidAmount = $paymentIntent['amount'];
        
        if (abs($paidAmount - $calculatedTotal) > 0.02) {
            Log::error('Montant incorrect', [
                'paid' => $paidAmount,
                'calculated' => $calculatedTotal,
            ]);

            throw new Exception(
                "Montant incorrect: payé {$paidAmount} MAD, calculé {$calculatedTotal} MAD"
            );
        }

        // 5. Vérifier devise
        if ($paymentIntent['currency'] !== 'mad') {
            throw new Exception("Devise incorrecte");
        }

        return $paymentIntent;
    }
}
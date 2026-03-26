<?php
// app/Http/Controllers/API/StripeWebhookController.php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\PaymentService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Stripe\Webhook;
use Stripe\Exception\SignatureVerificationException;
use Log;

class StripeWebhookController extends Controller
{
    protected $paymentService;

    public function __construct(PaymentService $paymentService)
    {
        $this->paymentService = $paymentService;
    }

    public function handleWebhook(Request $request)
    {
        $payload = $request->getContent();
        $sig_header = $request->header('Stripe-Signature');
        $endpoint_secret = config('services.stripe.webhook_secret');

        try {
            $event = Webhook::constructEvent($payload, $sig_header, $endpoint_secret);
        } catch (SignatureVerificationException $e) {
            return response()->json(['error' => 'Signature invalide'], 400);
        }

        switch ($event->type) {
            case 'payment_intent.succeeded':
                return $this->handlePaymentSuccess($event->data->object);
                
            case 'payment_intent.payment_failed':
                return $this->handlePaymentFailed($event->data->object);
                
            default:
                return response()->json(['status' => 'received']);
        }
    }

    protected function handlePaymentSuccess($paymentIntent)
    {
        try {
            $this->paymentService->confirmStripePayment($paymentIntent->id);            
            return response()->json(['status' => 'success']);
            
        } catch (\Exception $e) {
            return response()->json(['error' => 'Erreur traitement'], 500);
        }
    }

    protected function handlePaymentFailed($paymentIntent)
    {
        Log::warning('Paiement échoué', [
            'payment_intent_id' => $paymentIntent->id,
            'error' => $paymentIntent->last_payment_error ?? 'Unknown error'
        ]);

        return response()->json(['status' => 'failed_handled']);
    }
}
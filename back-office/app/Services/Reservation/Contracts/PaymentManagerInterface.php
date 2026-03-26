<?php

namespace App\Services\Reservation\Contracts;

use App\Models\Paiement;
use App\Models\Facture;

/**
 * Interface pour la gestion des paiements
 */
interface PaymentManagerInterface
{
    /**
     * Créer un paiement
     * 
     * @param Facture $facture
     * @param float $montant
     * @param array $options
     * @return Paiement
     */
    public function create(Facture $facture, float $montant, array $options = []): Paiement;

    /**
     * Vérifier un paiement externe (Stripe, PayPal, etc.)
     * 
     * @param array $paymentData
     * @return array
     */
    public function verify(array $paymentData): array;

    /**
     * Rembourser un paiement
     * 
     * @param string $transactionRef
     * @param string|null $raison
     * @return bool
     */
    public function refund(string $transactionRef, ?string $raison = null): bool;

    /**
     * Générer une référence de transaction
     * 
     * @return string
     */
    public function generateTransactionRef(): string;
}

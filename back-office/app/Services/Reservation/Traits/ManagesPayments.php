<?php

namespace App\Services\Reservation\Traits;

use App\Models\Paiement;
use App\Models\Facture;
use Illuminate\Support\Facades\Log;

/**
 * Trait pour la gestion des paiements
 * Utilisé par tous les services de réservation
 */
trait ManagesPayments
{
    /**
     * Créer un paiement
     * 
     * @param Facture $facture
     * @param float $montant
     * @param array $options
     * @return Paiement
     */
    protected function createPaiement(Facture $facture, float $montant, array $options = []): Paiement
    {
        $paiement = Paiement::create([
            'facture_id' => $facture->facture_id,
            'montant' => $montant,
            'methode' => $options['methode'] ?? 'espèces',
            'statut' => $options['statut'] ?? 'réussi',
            'transaction_ref' => $options['transaction_ref'] ?? $this->generateTransactionRef(),
            'date_paiement' => $options['date_paiement'] ?? now(),
            'meta' => json_encode($options['meta'] ?? []),
        ]);

        // Mettre à jour le statut de la facture
        $facture->updateStatut();

        return $paiement;
    }

    /**
     * Générer une référence de transaction unique
     * 
     * @return string
     */
    protected function generateTransactionRef(): string
    {
        return 'PAY-' . now()->format('YmdHis') . '-' . strtoupper(substr(uniqid(), -6));
    }

    /**
     * Mapper le statut Stripe vers le statut système
     * 
     * @param string $stripeStatus
     * @return string
     */
    protected function mapPaymentStatus(string $stripeStatus): string
    {
        return match($stripeStatus) {
            'succeeded' => 'réussi',
            'pending' => 'en_attente',
            'failed' => 'échoué',
            'refunded' => 'remboursé',
            'canceled' => 'annulé',
            default => 'en_attente',
        };
    }

    /**
     * Vérifier si une facture est entièrement payée
     * 
     * @param Facture $facture
     * @return bool
     */
    protected function isFactureFullyPaid(Facture $facture): bool
    {
        $totalPaye = $facture->paiements()
            ->where('statut', 'réussi')
            ->sum('montant');

        return $totalPaye >= $facture->montant_total;
    }

    /**
     * Calculer le montant restant à payer
     * 
     * @param Facture $facture
     * @return float
     */
    protected function getMontantRestant(Facture $facture): float
    {
        $totalPaye = $facture->paiements()
            ->where('statut', 'réussi')
            ->sum('montant');

        return max(0, $facture->montant_total - $totalPaye);
    }

    /**
     * Valider les données de paiement
     * 
     * @param array $data
     * @return array
     * @throws \Illuminate\Validation\ValidationException
     */
    protected function validatePaymentData(array $data): array
    {
        return validator($data, [
            'montant' => 'required|numeric|min:0.01',
            'methode' => 'required|in:espèces,carte,virement,stripe,en_ligne',
            'transaction_ref' => 'nullable|string|max:255',
        ])->validate();
    }
}

<?php

namespace App\Services\Reservation\Traits;

use App\Models\Facture;
use App\Models\Reservation;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

/**
 * Trait pour la gestion des factures
 * Utilisé par tous les services de réservation
 */
trait ManagesFactures
{
    /**
     * Créer une facture
     * 
     * @param Reservation $reservation
     * @param float $montantTotal
     * @param string $nature
     * @param array $options
     * @return Facture
     */
    protected function createFacture(
    Reservation $reservation, 
    float $montantTotal, 
    string $nature = 'provisoire',
    array $options = []
): Facture {
    $lastVersion = Facture::where('reservation_id', $reservation->reservation_id)
        ->max('version') ?? 0;

    $facture = Facture::create([
        'reservation_id' => $reservation->reservation_id,
        'montant_total' => $montantTotal,
        'montant_ht' => $options['montant_ht'] ?? $montantTotal,
        'montant_tva' => $options['montant_tva'] ?? 0,
        'taux_tva' => $options['taux_tva'] ?? 0,
        
        // ✅ AJOUTEZ CES LIGNES
        'montant_taxe_sejour' => $options['montant_taxe_sejour'] ?? 0,
        'montant_frais_service' => $options['montant_frais_service'] ?? 0,
        'montant_commission_agence' => $options['montant_commission_agence'] ?? 0,
        'taux_commission_plateforme' => $options['taux_commission_plateforme'] ?? 0,
        'taux_commission_agence' => $options['taux_commission_agence'] ?? 0,
        
        'nature' => $nature,
        'version' => $lastVersion + 1,
        'date_facture' => now(),
        'statut' => 'impayée',  // ✅ Changez en 'payée' si paiement déjà fait
        'type_facture' => $options['type_facture'] ?? 'hotel',
        'currency' => $options['currency'] ?? 'MAD',
        'idAgence' => $options['idAgence'] ?? null,
        'montant_commission' => $options['montant_commission'] ?? 0,
        'montant_reversé' => $options['montant_reversé'] ?? $montantTotal,
        'stripe_payment_intent_id' => $options['stripe_payment_intent_id'] ?? null,
        'detail_tarification' => $options['detail_tarification'] ?? null,
        'notes' => $options['notes'] ?? null,
    ]);

    return $facture;
}

    /**
     * Récupérer la facture active d'une réservation
     * 
     * @param Reservation $reservation
     * @return Facture|null
     */
    protected function getActiveFacture(Reservation $reservation): ?Facture
    {
        return $reservation->factures()
            ->whereIn('nature', ['provisoire', 'finale'])
            ->whereNotIn('statut', ['annulée'])
            ->orderByDesc('version')
            ->first();
    }

    /**
     * Mettre à jour une facture en finale
     * 
     * @param Reservation $reservation
     * @param array $options
     * @return Facture
     */
    protected function updateToFactureFinale(Reservation $reservation, array $options = []): Facture
    {
        $montantTotal = $this->calculateTotalWithExtras($reservation);
        $facture = $this->getActiveFacture($reservation);

        if ($facture) {
            $facture->update([
                'nature' => 'finale',
                'montant_total' => $montantTotal,
                'date_facture' => now(),
                'version' => ($facture->version ?? 1) + 1,
                'statut' => 'impayée',
            ]);
        } else {
            $facture = $this->createFacture($reservation, $montantTotal, 'finale', $options);
        }

        // Mettre à jour le statut selon les paiements
        $facture->updateStatut();


        return $facture;
    }

    /**
     * Calculer le montant total avec extras
     * 
     * @param Reservation $reservation
     * @return float
     */
    protected function calculateTotalWithExtras(Reservation $reservation): float
    {
        $totalNuits = $this->calculateTotalAmount(
            $reservation->chambre,
            $reservation->date_debut,
            $reservation->date_fin
        );

        // Ajouter les extras (services supplémentaires)
        $extrasTotal = $reservation->extras()->sum('montant') ?? 0;

        // Ajouter les services de réservation
        $servicesTotal = $reservation->services()->sum('total_price') ?? 0;

        return $totalNuits + $extrasTotal + $servicesTotal;
    }

    /**
     * Calculer le montant de base (nuits)
     * 
     * @param mixed $chambre
     * @param string $dateDebut
     * @param string $dateFin
     * @return float
     */
    protected function calculateTotalAmount($chambre, string $dateDebut, string $dateFin): float
    {
        $dateDebut = Carbon::parse($dateDebut);
        $dateFin = Carbon::parse($dateFin);
        $nuits = $dateDebut->diffInDays($dateFin);

        return $nuits * ($chambre->prix_nuitee ?? 0);
    }

    /**
     * Annuler une facture
     * 
     * @param Facture $facture
     * @return bool
     */
    protected function cancelFacture(Facture $facture): bool
    {
        $facture->update(['statut' => 'annulée']);

        return true;
    }
}

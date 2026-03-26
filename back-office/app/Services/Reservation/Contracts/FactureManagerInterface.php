<?php

namespace App\Services\Reservation\Contracts;

use App\Models\Facture;
use App\Models\Reservation;

/**
 * Interface pour la gestion des factures
 */
interface FactureManagerInterface
{
    /**
     * Créer une facture
     * 
     * @param Reservation $reservation
     * @param float $montantTotal
     * @param string $nature
     * @return Facture
     */
    public function create(Reservation $reservation, float $montantTotal, string $nature = 'provisoire'): Facture;

    /**
     * Récupérer la facture active d'une réservation
     * 
     * @param Reservation $reservation
     * @return Facture|null
     */
    public function getActive(Reservation $reservation): ?Facture;

    /**
     * Mettre à jour une facture en finale
     * 
     * @param Reservation $reservation
     * @return Facture
     */
    public function updateToFinale(Reservation $reservation): Facture;

    /**
     * Générer le PDF de la facture
     * 
     * @param Facture $facture
     * @return string|null
     */
    public function generatePdf(Facture $facture): ?string;

    /**
     * Calculer le montant total avec extras
     * 
     * @param Reservation $reservation
     * @return float
     */
    public function calculateTotal(Reservation $reservation): float;
}

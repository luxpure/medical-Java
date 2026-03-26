<?php

namespace App\Services\Facture;

use App\Models\Facture;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Interface pour les services de factures
 */
interface FactureServiceInterface
{
    /**
     * Lister les factures avec filtres
     * 
     * @param int $entityId (hotelId ou agenceId)
     * @param int $perPage
     * @param array $filters
     * @return LengthAwarePaginator
     */
    public function listFactures(int $entityId, int $perPage = 15, array $filters = []): LengthAwarePaginator;

    /**
     * Récupérer une facture spécifique
     * 
     * @param int $entityId
     * @param int $factureId
     * @return Facture
     */
    public function getFacture(int $entityId, int $factureId): Facture;

    /**
     * Télécharger le PDF d'une facture
     * 
     * @param Facture $facture
     * @return mixed
     */
    public function downloadFacture(Facture $facture);

    /**
     * Récupérer les statistiques
     * 
     * @param int $entityId
     * @param array $filters
     * @return array
     */
    public function getStatistics(int $entityId, array $filters = []): array;

    /**
     * Enregistrer un paiement
     * 
     * @param Facture $facture
     * @param array $data
     * @return array
     */
    public function storePaiement(Facture $facture, array $data): array;
}

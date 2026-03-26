<?php

namespace App\Services\Facture\Traits;

use Illuminate\Support\Collection;

/**
 * Trait pour le calcul des statistiques de factures
 */
trait ManagesFactureStats
{
    /**
     * Calculer les statistiques à partir d'une collection de factures
     * 
     * @param Collection $factures
     * @return array
     */
    protected function calculateStats(Collection $factures): array
    {
        return [
            'total_factures' => $factures->count(),
            'montant_total' => round($factures->sum('montant_total'), 2),
            'total_paye' => round($factures->sum('montant_paye'), 2),
            'total_restant' => round($factures->sum('montant_restant'), 2),
            'factures_payees' => [
                'nombre' => $factures->where('statut', 'payée')->count(),
                'montant' => round($factures->where('statut', 'payée')->sum('montant_total'), 2),
            ],
            'factures_impayees'  => [
                'nombre' => $factures->where('statut', 'impayée')->count(),
                'montant' => round($factures->where('statut', 'impayée')->sum('montant_total'), 2),
            ],
            
        ];
    }

    /**
     * Calculer les statistiques spécifiques aux agences
     * 
     * @param Collection $factures
     * @return array
     */
    protected function calculateAgenceStats(Collection $factures): array
    {
        $baseStats = $this->calculateStats($factures);

        return array_merge($baseStats, [
            'commission_agence_total' => round($factures->sum('montant_commission_agence'), 2),
            'montant_reverse_hotel' => round($factures->sum('montant_reversé'), 2),
        ]);
    }
}

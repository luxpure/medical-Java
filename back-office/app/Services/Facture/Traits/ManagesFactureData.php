<?php

namespace App\Services\Facture\Traits;

use App\Models\Facture;
use Illuminate\Support\Facades\Log;

/**
 * Trait pour la gestion des données de factures
 */
trait ManagesFactureData
{
    /**
     * Appliquer les filtres communs
     * 
     * @param mixed $query
     * @param array $filters
     * @return void
     */
    protected function applyCommonFilters($query, array $filters): void
    {
        // Filtre par statut
        if (!empty($filters['statut'])) {
            $query->where('statut', $filters['statut']);
        }

        // Filtre par nature
        if (!empty($filters['nature'])) {
            $query->where('nature', $filters['nature']);
        }

        // Filtre par période
        if (!empty($filters['date_debut'])) {
            $query->whereDate('date_facture', '>=', $filters['date_debut']);
        }

        if (!empty($filters['date_fin'])) {
            $query->whereDate('date_facture', '<=', $filters['date_fin']);
        }

        // Recherche
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('numero_facture', 'like', "%{$search}%")
                    ->orWhereHas('reservation', function ($subQ) use ($search) {
                        $subQ->where('reference', 'like', "%{$search}%")
                            ->orWhereHas('client', function ($clientQ) use ($search) {
                                $clientQ->where('nom', 'like', "%{$search}%")
                                    ->orWhere('prenom', 'like', "%{$search}%");
                            });
                    });
            });
        }
    }

    /**
     * Formater une facture pour l'affichage
     * 
     * @param Facture $facture
     * @return array
     */
    protected function formatFacture(Facture $facture): array
    {
        return [
            'facture_id' => $facture->facture_id,
            'numero_facture' => $facture->numero_facture,
            'reservation_id' => $facture->reservation_id,
            'reference_reservation' => $facture->reservation->reference ?? null,
            'client' => $facture->reservation->client 
                ? $facture->reservation->client->nom . ' ' . $facture->reservation->client->prenom 
                : null,
            'email_client' => $facture->reservation->client->email, 
            'montant_total' => $facture->montant_total,
            'montant_paye' => $facture->montant_paye,
            'montant_restant' => $facture->montant_restant,
            'statut' => $facture->statut,
            'nature' => $facture->nature,
            'date_facture' => $facture->date_facture,
            'pdf_path' => $facture->pdf_path,
            'pdf_url' => $facture->pdf_path ? asset('storage/' . $facture->pdf_path) : null,
        ];
    }

    /**
     * Décoder les détails de tarification
     * 
     * @param Facture $facture
     * @return array|null
     */
    protected function decodeDetailTarification(Facture $facture): ?array
    {
        if (empty($facture->detail_tarification)) {
            return null;
        }

        try {
            return json_decode($facture->detail_tarification, true);
        } catch (\Exception $e) {
            Log::error('Erreur décodage detail_tarification', [
                'facture_id' => $facture->facture_id,
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }
}

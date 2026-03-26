<?php

namespace App\Services\Facture;

use App\Models\Facture;
use App\Models\Paiement;
use App\Services\Facture\Traits\{ManagesFactureData, ManagesFactureStats};
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Service de base pour les factures
 * Contient toutes les fonctionnalités communes
 */
abstract class BaseFactureService implements FactureServiceInterface
{
    use ManagesFactureData, ManagesFactureStats;

    public function __construct(
        protected readonly FacturePdfService $pdfService
    ) {}

    /**
     * Relations communes à charger
     * 
     * @return array
     */
    protected function getCommonRelations(): array
    {
        return [
            'reservation:reservation_id,reference,client_id,chambre_id',
            'reservation.client:client_id,nom,prenom,email,telephone',
            'reservation.chambre:chambre_id,numero_chambre,type_chambre_id',
            'reservation.chambre.typeChambre:id,nom',
            'paiements' => function($query) {
                $query->where('statut', 'réussi')->orderBy('date_paiement');
            }
        ];
    }

    /**
     * Télécharger une facture PDF
     * 
     * @param Facture $facture
     * @return mixed
     */
    public function downloadFacture(Facture $facture)
    {
        return $this->pdfService->downloadDirect($facture);
    }

    /**
     * Enregistrer un paiement
     * 
     * @param Facture $facture
     * @param array $data
     * @return array
     */
    public function storePaiement(Facture $facture, array $data): array
    {
        return DB::transaction(function () use ($facture, $data) {
            
            $montant = round(floatval($data['montant']), 2);

            // Créer le paiement
            $paiement = Paiement::create([
                'facture_id' => $facture->facture_id,
                'montant' => $montant,
                'methode' => $data['methode'],
                'statut' => 'réussi',
                'transaction_ref' => $data['transaction_ref'] ?? 'PAY-' . now()->format('YmdHis'),
                'date_paiement' => $data['date_paiement'] ?? now(),
                'meta' => isset($data['meta']) ? json_encode($data['meta']) : null,
            ]);

            // Mettre à jour automatiquement le statut de la facture
            $facture->updateStatut();
            $facture->refresh();
            //Régénérer le PDF après paiement
            try {
                if ($facture->type_facture === 'service') {
                    $this->pdfService->regenerate($facture, 'pdf.facture-service');
                } else {
                    $this->pdfService->regenerate($facture);
                }
            } catch (\Exception $e) {
                Log::warning('PDF non régénéré après paiement', [
                    'facture_id' => $facture->facture_id,
                    'error' => $e->getMessage()
                ]);
            }

            return [
                'paiement' => $paiement,
                'facture' => $facture->fresh('paiements'),
            ];
        });
    }

    /**
     * Résumé des factures avec stats
     * 
     * @param int $entityId
     * @param array $filters
     * @return array
     */
    public function summary(int $entityId, array $filters = []): array
    {
        $factures = $this->getFacturesQuery($entityId, $filters)
            ->get()
            ->map(fn($facture) => $this->formatFacture($facture));

        return [
            'factures' => $factures,
            'stats' => $this->calculateStats($factures),
        ];
    }

    /**
     * Obtenir la requête de base pour les factures
     * Méthode abstraite à implémenter dans les classes enfants
     * 
     * @param int $entityId
     * @param array $filters
     * @return mixed
     */
    abstract protected function getFacturesQuery(int $entityId, array $filters);
}

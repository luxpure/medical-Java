<?php

namespace App\Services\Facture;

use App\Models\Facture;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Storage;
use Exception;

/**
 * Service de factures pour les agences
 */
class AgenceFactureService extends BaseFactureService
{
    /**
     * Lister les factures d'une agence
     * 
     * @param int $agenceId
     * @param int $perPage
     * @param array $filters
     * @return LengthAwarePaginator
     */
    public function listFactures(int $agenceId, int $perPage = 15, array $filters = []): LengthAwarePaginator
    {
        $query = $this->getFacturesQuery($agenceId, $filters);

        $paginated = $query->paginate($perPage);

        // Transformer avec formatage
        $paginated->getCollection()->transform(function($facture) {
            $formatted = $this->formatFacture($facture);
            $formatted['commission_agence'] = $facture->montant_commission_agence;
            return $formatted;
        });

        return $paginated;
    }

    /**
     * Récupérer une facture spécifique d'une agence
     * 
     * @param int $agenceId
     * @param int $factureId
     * @return Facture
     */
    public function getFacture(int $agenceId, int $factureId): Facture
    {
        $facture = Facture::with($this->getCommonRelations())
            ->where('type_facture', 'agence')
            ->where('idAgence', $agenceId)
            ->findOrFail($factureId);

        // Décoder les détails de tarification
        if ($facture->detail_tarification) {
            $facture->detail_tarification_decoded = $this->decodeDetailTarification($facture);
        }

        return $facture;
    }

    /**
     * Obtenir les statistiques d'une agence
     * 
     * @param int $agenceId
     * @param array $filters
     * @return array
     */
    public function getStatistics(int $agenceId, array $filters = []): array
    {
        $factures = $this->getFacturesQuery($agenceId, $filters)
            ->get()
            ->map(fn($f) => [
                'montant_total' => $f->montant_total,
                'montant_paye' => $f->montant_paye,
                'montant_restant' => $f->montant_restant,
                'montant_commission_agence' => $f->montant_commission_agence,
                'montant_reversé' => $f->montant_reversé,
                'statut' => $f->statut,
            ]);

        return $this->calculateAgenceStats(collect($factures));
    }

    /**
     * Télécharger le PDF d'une facture agence
     * 
     * @param int $agenceId
     * @param int $factureId
     * @return array
     * @throws Exception
     */
    public function downloadPdfInfo(int $agenceId, int $factureId): array
    {
        $facture = $this->getFacture($agenceId, $factureId);

        if (empty($facture->pdf_path)) {
            throw new Exception("Aucun PDF disponible pour cette facture");
        }

        // Vérifier l'existence du fichier
        if (!Storage::disk('public')->exists($facture->pdf_path)) {
            throw new Exception("Le fichier PDF n'existe pas");
        }

        return [
            'path' => $facture->pdf_path,
            'full_path' => Storage::disk('public')->path($facture->pdf_path),
            'url' => Storage::disk('public')->url($facture->pdf_path),
            'filename' => basename($facture->pdf_path),
        ];
    }

    /**
     * Exporter les factures en CSV
     * 
     * @param int $agenceId
     * @param array $filters
     * @return array
     */
    public function exportToCSV(int $agenceId, array $filters = []): array
    {
        $factures = $this->getFacturesQuery($agenceId, $filters)
            ->limit(10000)
            ->get();

        $data = $factures->map(function($facture) {
            return [
                'numero_facture' => $facture->numero_facture,
                'date_facture' => $facture->date_facture ? $facture->date_facture->format('d/m/Y H:i') : '',
                'reference_reservation' => $facture->reservation->reference ?? 'N/A',
                'client' => $facture->reservation && $facture->reservation->client 
                    ? $facture->reservation->client->nom . ' ' . $facture->reservation->client->prenom 
                    : 'N/A',
                'montant_total' => number_format($facture->montant_total, 2, ',', ' '),
                'commission_agence' => number_format($facture->montant_commission_agence ?? 0, 2, ',', ' '),
                'statut' => $facture->statut,
                'nature' => $facture->nature,
            ];
        })->toArray();

        return [
            'data' => $data,
            'total_records' => count($data),
        ];
    }

    /**
     * Obtenir la requête de base pour les factures d'une agence
     * 
     * @param int $agenceId
     * @param array $filters
     * @return mixed
     */
    protected function getFacturesQuery(int $agenceId, array $filters = [])
    {
        $query = Facture::with($this->getCommonRelations())
            ->where('type_facture', 'agence')
            ->where('idAgence', $agenceId)
            ->latest();

        $this->applyCommonFilters($query, $filters);

        return $query;
    }
}

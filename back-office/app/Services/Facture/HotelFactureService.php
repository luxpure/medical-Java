<?php

namespace App\Services\Facture;

use App\Models\Facture;
use App\Services\Facture\FacturePdfService;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Log;

/**
 * Service de factures pour les hôtels
 */
class HotelFactureService extends BaseFactureService
{
    public function __construct(
        protected readonly FacturePdfService $pdfService
    ) {}

    /**
     * Lister les factures d'un hôtel
     * 
     * @param int $hotelId
     * @param int $perPage
     * @param array $filters
     * @return LengthAwarePaginator
     */
    public function listFactures(int $hotelId, int $perPage = 15, array $filters = []): LengthAwarePaginator
    {
        $query = $this->getFacturesQuery($hotelId, $filters);

        $paginated = $query->paginate($perPage);

        // Transformer avec formatage
        $paginated->getCollection()->transform(function($facture) {
            $formatted = $this->formatFacture($facture);
            $formatted['reservation_source'] = $facture->reservation->source_reservation ?? 'interne';
            return $formatted;
        });

        return $paginated;
    }

    /**
     * Récupérer une facture spécifique
     * 
     * @param int $hotelId
     * @param int $factureId
     * @return Facture
     */
    public function getFacture(int $hotelId, int $factureId): Facture
    {
        return Facture::with($this->getCommonRelations())
            ->whereHas('reservation.chambre', function ($q) use ($hotelId) {
                $q->where('idHotel', $hotelId);
            })
            ->findOrFail($factureId);
    }

    /**
     * Télécharger une facture
     * 
     * @param Facture $facture
     * @return mixed
     */
    public function downloadFacture(Facture $facture)
    {
        try {
            // Vérifier si le PDF existe déjà
            if ($this->pdfService->pdfExists($facture)) {
                // Télécharger le PDF existant
                return response()->download(
                    storage_path('app/public/' . $facture->pdf_path),
                    'Facture-' . $facture->numero_facture . '.pdf'
                );
            }
            return $this->pdfService->downloadDirect($facture);

        } catch (\Exception $e) {
            Log::error('Erreur téléchargement facture', [
                'facture_id' => $facture->facture_id,
                'error' => $e->getMessage(),
            ]);

            throw $e;
        }
    }

    /**
     * Télécharger facture selon réservation et nature
     * 
     * @param int $reservationId
     * @param string|null $nature
     * @return mixed
     */
    public function downloadByReservation(int $reservationId, ?string $nature = null)
    {
        $reservation = \App\Models\Reservation::with(['factures', 'chambre'])->findOrFail($reservationId);
        
        // Déterminer la nature automatiquement si non fournie
        if (!$nature) {
            $nature = match($reservation->statut) {
                'check-out', 'terminée' => 'finale',
                'confirmée', 'check-in' => 'provisoire',
                default => 'provisoire',
            };
        }

        // Récupérer la facture correspondante
        $facture = $reservation->factures()
            ->where('nature', $nature)
            ->latest('version')
            ->first();

        // Si pas de facture avec la nature demandée, prendre la plus récente
        if (!$facture) {
            Log::warning('Facture avec nature spécifique non trouvée, recherche de la plus récente', [
                'nature_demandee' => $nature,
            ]);

            $facture = $reservation->factures()
                ->latest('version')
                ->latest('created_at')
                ->first();
        }

        if (!$facture) {
            throw new \Exception('Aucune facture trouvée pour cette réservation');
        }


        return $this->downloadFacture($facture);
    }

    /**
     * Obtenir les statistiques d'un hôtel
     * 
     * @param int $hotelId
     * @param array $filters
     * @return array
     */
    public function getStatistics(int $hotelId, array $filters = []): array
    {
        $factures = $this->getFacturesQuery($hotelId, $filters)
            ->get()
            ->map(fn($f) => [
                'montant_total' => $f->montant_total,
                'montant_paye' => $f->montant_paye,
                'montant_restant' => $f->montant_restant,
                'statut' => $f->statut,
            ]);

        return $this->calculateStats(collect($factures));
    }

    /**
     * Obtenir la requête de base pour les factures d'un hôtel
     * 
     * @param int $hotelId
     * @param array $filters
     * @return mixed
     */
    protected function getFacturesQuery(int $hotelId, array $filters = [])
    {
        $query = Facture::with($this->getCommonRelations())
            ->whereHas('reservation.chambre', function ($q) use ($hotelId) {
                $q->where('idHotel', $hotelId);
            })
            ->latest();

        $this->applyCommonFilters($query, $filters);

        return $query;
    }
}
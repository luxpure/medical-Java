<?php

namespace App\Services\Hotel;

use App\Models\Paiement;
use App\Models\Facture;
use App\Services\Facture\FacturePdfService; 
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class PaymentManagementService
{

    public function __construct(
            protected readonly FacturePdfService $pdfService
    ) {}
    /**
     * Statuts de paiement valides
     */
    private const STATUTS_VALIDES = ['en_attente', 'réussi', 'échoué', 'remboursé'];
    
    /**
     * Statuts permettant le téléchargement du reçu
     */
    private const STATUTS_RECU_DISPONIBLE = ['réussi', 'remboursé'];

    /**
     * Liste des paiements avec recherche et filtrage
     */
    public function getPayments(
        int $hotelId, 
        int $perPage = 10, 
        ?string $search = null, 
        ?string $statut = null
    ): LengthAwarePaginator {
            $query = Paiement::with([
                'facture',
                'facture.reservation',
                'facture.reservation.client',
                'facture.reservation.chambre'
            ])
            ->whereHas('facture.reservation.chambre', function ($q) use ($hotelId) {
                $q->where('idHotel', $hotelId);
            });

        // Filtre par recherche
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('transaction_ref', 'like', "%{$search}%")
                  ->orWhere('montant', 'like', "%{$search}%")
                  ->orWhereHas('facture.reservation.client', function ($subQ) use ($search) {
                      $subQ->where('nom', 'like', "%{$search}%")
                           ->orWhere('prenom', 'like', "%{$search}%")
                           ->orWhere('email', 'like', "%{$search}%");
                  });
            });
        }

        // Filtre par statut
        if ($statut && in_array($statut, self::STATUTS_VALIDES)) {
            $query->where('statut', $statut);
        }

        return $query->orderByDesc('created_at')
                    ->paginate($perPage);
    }

    /**
     * Télécharger le reçu PDF d'un paiement
     */
    public function downloadRecu(Paiement $paiement)
    {
        if (!in_array($paiement->statut, self::STATUTS_RECU_DISPONIBLE)) {
            throw new \Exception(
                'Reçu disponible uniquement pour les paiements réussis ou remboursés.'
            );
        }

        $paiement->loadMissing([
            'facture.reservation.client',
            'facture.reservation.chambre.hotel'
        ]);

        $pdf = Pdf::loadView('pdf.recu_paiement', compact('paiement'))
            ->setPaper('a5', 'portrait');

        $filename = $this->generateRecuFilename($paiement);

        // Sauvegarder dans storage
        Storage::disk('private')->put(
            'recus/' . $filename, 
            $pdf->output()
        );

        return $pdf->download($filename);
    }

    /**
     * Créer un paiement manuel (espèces, chèque, virement)
     */
    public function createManualPayment(Facture $facture, array $data): Paiement
    {
        return DB::transaction(function () use ($facture, $data) {
            $paiement = Paiement::create([
                'facture_id' => $facture->facture_id,
                'montant' => $data['montant'],
                'methode' => $data['methode'] ?? 'espèces',
                'statut' => 'réussi',
                'transaction_ref' => $data['transaction_ref'] ?? $this->generateTransactionRef(),
                'date_paiement' => now(),
                'meta' => isset($data['meta']) ? json_encode($data['meta']) : null,
            ]);

            $facture->updateStatut();
            //  Régénérer le PDF après paiement
            try {
                if ($facture->type_facture === 'service') {
                    $this->pdfService->regenerate($facture, 'pdf.facture-service');
                } else {
                    $this->pdfService->regenerate($facture,'pdf.facture_interne');
                }
            } catch (\Exception $e) {
                \Log::warning('PDF non régénéré après paiement', [
                    'facture_id' => $facture->facture_id,
                    'error' => $e->getMessage()
                ]);
            }


            return $paiement->fresh(['facture.reservation']);
        });
    }

    /**
     * Marquer un paiement comme échoué
     */
    public function markPaymentFailed(string $transactionRef, string $raison): bool
    {
        $paiement = Paiement::where('transaction_ref', $transactionRef)
            ->where('statut', 'en_attente')
            ->first();

        if (!$paiement) {
            return false;
        }

        $paiement->update([
            'statut' => 'échoué',
            'meta' => json_encode([
                'raison_echec' => $raison,
                'date_echec' => now()->toDateTimeString()
            ])
        ]);

        return true;
    }

    /**
     * Rembourser un paiement
     */
    public function refundPayment(Paiement $paiement, ?float $montant = null): Paiement
    {
        return DB::transaction(function () use ($paiement, $montant) {
            if ($paiement->statut !== 'réussi') {
                throw new \Exception(
                    'Impossible de rembourser un paiement non réussi'
                );
            }

            $montantRemboursement = $montant ?? $paiement->montant;

            if ($montantRemboursement > $paiement->montant) {
                throw new \Exception(
                    'Le montant du remboursement ne peut pas dépasser le montant payé'
                );
            }

            $remboursement = Paiement::create([
                'facture_id' => $paiement->facture_id,
                'montant' => -$montantRemboursement,
                'methode' => $paiement->methode,
                'statut' => 'remboursé',
                'transaction_ref' => $this->generateRefundRef($paiement),
                'date_paiement' => now(),
                'meta' => json_encode([
                    'paiement_original_id' => $paiement->paiement_id,
                    'montant_original' => $paiement->montant,
                    'raison' => 'Remboursement',
                    'type' => 'refund'
                ])
            ]);

            $paiement->facture->updateStatut();

            return $remboursement->fresh(['facture.reservation']);
        });
    }

    /**
     * Obtenir les statistiques des paiements
     */
    public function getPaymentStats(int $hotelId): array
    {
        $baseQuery = Paiement::whereHas('facture.reservation.chambre', function ($q) use ($hotelId) {
            $q->where('idHotel', $hotelId);
        });

        return [
            'total' => (clone $baseQuery)->sum('montant'),
            'reussi' => (clone $baseQuery)->where('statut', 'réussi')->sum('montant'),
            'en_attente' => (clone $baseQuery)->where('statut', 'en_attente')->sum('montant'),
            'echoue' => (clone $baseQuery)->where('statut', 'échoué')->count(),
            'rembourse' => (clone $baseQuery)->where('statut', 'remboursé')->sum('montant'),
            'count_total' => (clone $baseQuery)->count(),
        ];
    }

    /**
     * Générer un nom de fichier pour le reçu
     */
    private function generateRecuFilename(Paiement $paiement): string
    {
        return sprintf(
            'Recu-%s-%s.pdf',
            $paiement->transaction_ref,
            now()->format('YmdHis')
        );
    }

    /**
     * Générer une référence de transaction unique
     */
    private function generateTransactionRef(): string
    {
        return sprintf(
            'PAY-%s-%s',
            now()->format('YmdHis'),
            strtoupper(substr(md5(uniqid()), 0, 6))
        );
    }

    /**
     * Générer une référence de remboursement
     */
    private function generateRefundRef(Paiement $paiement): string
    {
        return 'REFUND-' . $paiement->transaction_ref;
    }
}
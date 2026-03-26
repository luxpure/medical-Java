<?php

namespace App\Services\Facture;

use App\Models\Facture;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

/**
 * Service unifié pour la génération de PDF de factures
 * Utilisable par Hotel ET Agence
 */
class FacturePdfService
{
    /**
     * Générer et sauvegarder le PDF de la facture
     * 
     * @param Facture $facture
     * @param string $view Template à utiliser
     * @return string Le chemin du fichier généré
     */
    public function generateAndStore(Facture $facture, ?string $view = null): string
    {
        try {
            // Charger les relations nécessaires
            $facture->load([
                'reservation.chambre.hotel',
                'reservation.services.service',
                'reservation.client',
                'reservation.extras',
                'paiements' => function($query) {
                    $query->where('statut', 'réussi')->orderBy('date_paiement');
                }
            ]);

            // Déterminer le template selon le type
            $viewName = $view ?? $this->getViewName($facture);

            // Générer le PDF
            $pdf = Pdf::loadView($viewName, [
                'facture' => $facture,
                'reservation' => $facture->reservation,
                'client' => $facture->reservation->client,
                'hotel' => $facture->reservation->chambre->hotel ?? null,
                'chambre' => $facture->reservation->chambre ?? null,
                'services' => $facture->reservation->services ?? collect(),
                'extras' => $facture->reservation->extras ?? collect(),
                'paiements' => $facture->paiements ?? collect(),
            ]);

            // Configuration PDF
            $pdf->setPaper('a4', 'portrait');
            $pdf->setOption('isHtml5ParserEnabled', true);
            $pdf->setOption('isRemoteEnabled', true);

            // Créer le nom de fichier
            $filename = $this->generateFilename($facture);
            $filepath = "factures/{$filename}";

            // Sauvegarder
            Storage::disk('public')->put($filepath, $pdf->output());

            // Mettre à jour la facture
            $facture->update([
                'pdf_path' => $filepath,
                'pdf_generated_at' => now(),
            ]);
            return $filepath;

        } catch (\Exception $e) {
            Log::error('Erreur génération PDF facture', [
                'facture_id' => $facture->facture_id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            throw $e;
        }
    }

    /**
     * Générer le PDF sans le sauvegarder (téléchargement direct)
     * 
     * @param Facture $facture
     * @param string|null $view
     * @return \Illuminate\Http\Response
     */
    public function downloadDirect(Facture $facture, ?string $view = null)
    {
        // Charger les relations
        $facture->load([
            'reservation.chambre.hotel',
            'reservation.services.service',
            'reservation.client',
            'reservation.extras',
            'paiements' => function($query) {
                $query->where('statut', 'réussi')->orderBy('date_paiement');
            }
        ]);

        $viewName = $view ?? $this->getViewName($facture);

        $pdf = Pdf::loadView($viewName, [
            'facture' => $facture,
            'reservation' => $facture->reservation,
            'client' => $facture->reservation->client,
            'hotel' => $facture->reservation->chambre->hotel ?? null,
            'chambre' => $facture->reservation->chambre ?? null,
            'services' => $facture->reservation->services ?? collect(),
            'extras' => $facture->reservation->extras ?? collect(),
            'paiements' => $facture->paiements ?? collect(),
        ])->setPaper('a4', 'portrait');

        $filename = 'Facture-' . ($facture->numero_facture ?? $facture->facture_id) . '.pdf';

        return $pdf->download($filename);
    }

    /**
     * Régénérer le PDF (supprime l'ancien)
     * 
     * @param Facture $facture
     * @param string|null $view
     * @return string
     */
    public function regenerate(Facture $facture, ?string $view = null): string
    {
        $this->deleteOldPdf($facture);
        return $this->generateAndStore($facture, $view);
    }

    /**
     * Supprimer l'ancien PDF si existe
     * 
     * @param Facture $facture
     * @return void
     */
    public function deleteOldPdf(Facture $facture): void
    {
        if ($facture->pdf_path && Storage::disk('public')->exists($facture->pdf_path)) {
            Storage::disk('public')->delete($facture->pdf_path);
        }
    }

    /**
     * Déterminer le nom de la vue selon le type de facture
     * 
     * @param Facture $facture
     * @return string
     */
    protected function getViewName(Facture $facture): string
    {
        return match($facture->type_facture) {
            'agence' => 'pdf.facture-agence',
            'hotel' => 'pdf.factures_interne',
            default => 'pdf.factures_interne',
        };
    }

    /**
     * Générer le nom du fichier PDF
     * 
     * @param Facture $facture
     * @return string
     */
    protected function generateFilename(Facture $facture): string
    {
        $numero = str_replace(['/', ' ', '\\'], '-', $facture->numero_facture ?? $facture->facture_id);
        $date = now()->format('Y-m-d-His');
        $type = $facture->type_facture;
        
        return "facture-{$type}-{$numero}-{$date}.pdf";
    }

    /**
     * Vérifier si le PDF existe
     * 
     * @param Facture $facture
     * @return bool
     */
    public function pdfExists(Facture $facture): bool
    {
        return $facture->pdf_path && Storage::disk('public')->exists($facture->pdf_path);
    }

    /**
     * Obtenir l'URL complète du PDF
     * 
     * @param Facture $facture
     * @return string|null
     */
    public function getPdfUrl(Facture $facture): ?string
    {
        if (!$this->pdfExists($facture)) {
            return null;
        }

        return Storage::disk('public')->url($facture->pdf_path);
    }
}

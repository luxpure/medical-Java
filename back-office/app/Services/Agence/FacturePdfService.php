<?php
// app/Services/Agence/FacturePdfService.php

namespace App\Services\Agence;

use App\Models\Facture;
use App\Models\Reservation;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class FacturePdfService
{
    /**
     * Générer et sauvegarder le PDF de la facture
     */
    public function generateAndStore(Facture $facture): string
    {
        try {
            // Charger les relations nécessaires
            $facture->load([
                'reservation.chambre.hotel',
                'reservation.services.service',
                'reservation.client'
            ]);

            // Générer le PDF
            $pdf = Pdf::loadView('pdf.facture-agence', [
                'facture' => $facture,
                'reservation' => $facture->reservation,
                'client' => $facture->reservation->client,
                'hotel' => $facture->reservation->chambre->hotel,
                'chambre' => $facture->reservation->chambre,
                'services' => $facture->reservation->services,
            ]);

            // Définir les options du PDF
            $pdf->setPaper('a4', 'portrait');
            $pdf->setOption('isHtml5ParserEnabled', true);
            $pdf->setOption('isRemoteEnabled', true);

            // Créer le nom de fichier
            $filename = $this->generateFilename($facture);
            $filepath = "factures/{$filename}";

            // Sauvegarder dans storage/app/public/factures
            Storage::disk('public')->put($filepath, $pdf->output());

            // Mettre à jour la facture avec le chemin
            $facture->update([
                'pdf_path' => $filepath,
                'pdf_generated_at' => now(),
            ]);
            return $filepath;

        } catch (\Exception $e) {
            Log::error('Erreur génération PDF facture', [
                'facture_id' => $facture->facture_id,
                'error' => $e->getMessage(),
            ]);

            throw $e;
        }
    }

    /**
     * Générer le nom du fichier PDF
     */
    protected function generateFilename(Facture $facture): string
    {
        $numero = str_replace(['/', ' '], '-', $facture->numero_facture);
        $date = now()->format('Y-m-d');
        
        return "facture-{$numero}-{$date}.pdf";
    }

    /**
     * Supprimer l'ancien PDF si existe
     */
    public function deleteOldPdf(Facture $facture): void
    {
        if ($facture->pdf_path && Storage::disk('public')->exists($facture->pdf_path)) {
            Storage::disk('public')->delete($facture->pdf_path);
        }
    }

    /**
     * Régénérer le PDF (supprime l'ancien)
     */
    public function regenerate(Facture $facture): string
    {
        $this->deleteOldPdf($facture);
        return $this->generateAndStore($facture);
    }
}
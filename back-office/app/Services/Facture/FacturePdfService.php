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
            // Charger les relations selon le type
            if ($view === 'pdf.facture-service') {
                // ✅ Pour les factures de services
                $facture->load([
                    'paiements' => fn($q) => $q->where('statut', 'réussi')->orderBy('date_paiement'),
                    'reservation.client',
                    'reservation.chambre.hotel',
                ]);

                $hotel      = $facture->reservation?->chambre?->hotel;
                $client     = $facture->reservation?->client;
                $reservation = $facture->reservation;

                $data = [
                    'facture'     => $facture,
                    'hotel'       => $hotel,
                    'client'      => $client,
                    'reservation' => $reservation,
                    'paiements'   => $facture->paiements,
                    // Pas besoin de services/extras/chambre pour facture-service
                    'services'    => collect(),
                    'extras'      => collect(),
                    'chambre'     => null,
                ];
            } else {
                // ✅ Pour les factures chambre (existant)
                $facture->load([
                    'reservation.chambre.hotel',
                    'reservation.services.service',
                    'reservation.client',
                    'reservation.extras',
                    'paiements' => fn($q) => $q->where('statut', 'réussi')->orderBy('date_paiement'),
                ]);

                $data = [
                    'facture'     => $facture,
                    'reservation' => $facture->reservation,
                    'client'      => $facture->reservation?->client,
                    'hotel'       => $facture->reservation?->chambre?->hotel,
                    'chambre'     => $facture->reservation?->chambre,
                    'services'    => $facture->reservation?->services ?? collect(),
                    'extras'      => $facture->reservation?->extras ?? collect(),
                    'paiements'   => $facture->paiements,
                ];
            }

            $viewName = $view ?? $this->getViewName($facture);
            $pdf      = Pdf::loadView($viewName, $data)
                ->setPaper('a4', 'portrait')
                ->setOption('isHtml5ParserEnabled', true)
                ->setOption('isRemoteEnabled', true);

            $filename = $this->generateFilename($facture);
            $filepath = "factures/{$filename}";

            Storage::disk('public')->put($filepath, $pdf->output());

            $facture->update([
                'pdf_path'          => $filepath,
                'pdf_generated_at'  => now(),
            ]);

            return $filepath;

        } catch (\Exception $e) {
            Log::error('Erreur génération PDF facture', [
                'facture_id' => $facture->facture_id,
                'error'      => $e->getMessage(),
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
    try {
        // ✅ Charger les relations selon le type de facture
        if ($facture->type_facture === 'service') {
            // Pour services : charger uniquement si reservation_id existe
            $facture->load(['paiements' => fn($q) => $q->where('statut', 'réussi')->orderBy('date_paiement')]);
            
            if ($facture->reservation_id) {
                // Service lié à une réservation chambre
                $facture->load(['reservation.client', 'reservation.chambre.hotel']);
                $hotel = $facture->reservation->chambre->hotel ?? null;
                $client = $facture->reservation->client ?? null;
                $reservation = $facture->reservation;
            } else {
                // Service walk-in : récupérer hotel depuis detail_tarification
                $detail = is_string($facture->detail_tarification) 
                    ? json_decode($facture->detail_tarification, true) 
                    : $facture->detail_tarification;
                    
                $hotel = \App\Models\Hotel::find($detail['hotel_id'] ?? 1);
                $client = null;
                $reservation = null;
            }
            
            $data = [
                'facture'     => $facture,
                'hotel'       => $hotel,
                'client'      => $client,
                'reservation' => $reservation,
                'paiements'   => $facture->paiements ?? collect(),
            ];
            
            $viewName = $view ?? 'pdf.facture-service';
            
        } else {
            // ✅ Facture chambre classique
            $facture->load([
                'reservation.chambre.hotel',
                'reservation.services.service',
                'reservation.client',
                'reservation.extras',
                'paiements' => fn($q) => $q->where('statut', 'réussi')->orderBy('date_paiement')
            ]);
            
            $data = [
                'facture'     => $facture,
                'reservation' => $facture->reservation,
                'client'      => $facture->reservation->client,
                'hotel'       => $facture->reservation->chambre->hotel ?? null,
                'chambre'     => $facture->reservation->chambre ?? null,
                'services'    => $facture->reservation->services ?? collect(),
                'extras'      => $facture->reservation->extras ?? collect(),
                'paiements'   => $facture->paiements ?? collect(),
            ];
            
            $viewName = $view ?? $this->getViewName($facture);
        }

        $pdf = Pdf::loadView($viewName, $data)
            ->setPaper('a4', 'portrait')
            ->setOption('isHtml5ParserEnabled', true)
            ->setOption('isRemoteEnabled', true);

        $filename = 'Facture-' . ($facture->numero_facture ?? $facture->facture_id) . '.pdf';

        return $pdf->download($filename);
        
    } catch (\Exception $e) {
        \Log::error('Erreur téléchargement PDF facture', [
            'facture_id' => $facture->facture_id,
            'type'       => $facture->type_facture,
            'error'      => $e->getMessage(),
            'trace'      => $e->getTraceAsString()
        ]);
        throw $e;
    }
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

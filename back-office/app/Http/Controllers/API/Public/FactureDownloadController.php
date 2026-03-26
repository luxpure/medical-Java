<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Facture;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class FactureDownloadController extends Controller
{
    /**
     * Télécharger la facture PDF
     */
    public function download(Facture $facture)
    {
        try {
            // 1️⃣ Vérifier que le PDF existe
            if (!$facture->pdf_path || !Storage::disk('public')->exists($facture->pdf_path)) {
                return response()->json([
                    'message' => 'Facture PDF indisponible'
                ], Response::HTTP_NOT_FOUND);
            }

            // 2️⃣ Nom du fichier
            $fileName = sprintf(
                'facture-%s.pdf',
                $facture->numero_facture ?? $facture->facture_id
            );
            // 4️⃣ Télécharger le fichier
            return Storage::disk('public')->download(
                $facture->pdf_path,
                $fileName,
                [
                    'Content-Type' => 'application/pdf',
                ]
            );

        } catch (\Throwable $e) {
            Log::error('❌ Erreur téléchargement facture', [
                'facture_id' => $facture->facture_id ?? null,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'message' => 'Erreur lors du téléchargement de la facture'
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}

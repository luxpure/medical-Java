<?php
namespace App\Listeners;

use App\Events\ReservationConfirmed;
use App\Events\ReservationCheckedOut;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Storage;
use App\Mail\FactureMail;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class GeneratePdfAndEmailFacture implements ShouldQueue
{
    use InteractsWithQueue;

    /**
     * Handle both ReservationConfirmed and ReservationCheckedOut events.
     */
    public function handle($event)
    {
        $reservation = $event->reservation;
        $facture = $event->facture;

        if (!$facture) {
            Log::warning("Pas de facture attachée pour reservation {$reservation->reservation_id}");
            return;
        }

        // Récupérer le type directement depuis l'événement
        $type = $event->type ?? 'unknown';

        try {
            // Charger relations nécessaires
            $facture->load('reservation.chambre.hotel', 'reservation.extras');

            // Générer PDF via la vue blade
            $pdf = Pdf::loadView('pdf.factures_interne', compact('facture', 'type'))
                      ->setPaper('a4', 'portrait');

            // Sauvegarder dans storage/app/private/factures
            $dir = 'factures';
            $filename = 'Facture-' . $type . '-' . ($facture->numero_facture ?? $facture->facture_id) . '.pdf';

            Storage::disk('private')->put("{$dir}/{$filename}", $pdf->output());

            // Mettre à jour pdf_path
            $facture->pdf_path = "{$dir}/{$filename}";
            $facture->save();

            // Envoyer l'e-mail si l'adresse existe
           if (!empty($reservation->email)) {
                Mail::to($reservation->email)->send(new FactureMail($facture, $type));
            } else {
                Log::error("Reservation {$reservation->reservation_id} n'a pas d'email client.");
            }
        } catch (\Exception $e) {
            Log::error("Erreur génération/envoi facture: " . $e->getMessage(), [
                'reservation' => $reservation->reservation_id
            ]);
        }
    }
}

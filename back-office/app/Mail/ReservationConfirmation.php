<?php

namespace App\Mail;

use App\Models\Reservation;
use App\Models\Client;
use App\Models\Facture;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;

class ReservationConfirmation extends Mailable
{
    use Queueable, SerializesModels;

    public Reservation $reservation;
    public Client $client;
    public Facture $facture;

    public function __construct(
        Reservation $reservation,
        Client $client,
        Facture $facture
    ) {
        $this->reservation = $reservation;
        $this->client = $client;
        $this->facture = $facture;
    }

    public function build(): self
    {
        $email = $this
            ->subject('Confirmation de votre réservation - ' . $this->reservation->reference)
            ->view('emails.reservation-confirmation')
            ->with([
                'reservation' => $this->reservation,
                'client' => $this->client,
                'facture' => $this->facture,
                'hotel' => $this->reservation->chambre->hotel,
                'chambre' => $this->reservation->chambre,
            ]);

        // ✅ Attacher le PDF si disponible
        if ($this->facture->pdf_path && Storage::disk('public')->exists($this->facture->pdf_path)) {
            $email->attach(
                storage_path('app/public/' . $this->facture->pdf_path),
                [
                    'as' => 'facture-' . $this->facture->numero_facture . '.pdf',
                    'mime' => 'application/pdf',
                ]
            );
        }

        return $email;
    }
}
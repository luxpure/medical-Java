<?php

namespace App\Mail;

use App\Models\Facture;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;

class FactureMail extends Mailable
{
    use Queueable, SerializesModels;

    public $facture;
    public $type;

    /**
     * Create a new message instance.
     */
    public function __construct(Facture $facture, string $type = 'confirmation')
    {
        $this->facture = $facture;
        $this->type = $type;
    }

    /**
     * Build the message.
     */
    public function build()
    {
        $subject = "Votre facture - " . ($this->facture->numero_facture ?? $this->facture->facture_id);

        $mail = $this->subject($subject)
                     ->view('emails.facture')
                     ->with([
                         'facture' => $this->facture,
                         'type' => $this->type
                     ]);
                     
        // Joindre le PDF depuis le disque privé
        if ($this->facture->pdf_path && Storage::disk('private')->exists($this->facture->pdf_path)) {
            $mail->attach(Storage::disk('private')->path($this->facture->pdf_path));
        } else {
            \Log::warning("PDF non trouvé pour facture {$this->facture->facture_id}");
        }

        return $mail;
    }
}

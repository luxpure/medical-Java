<?php
namespace App\Mail;

use App\Models\ContactMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ContactHotelMail extends Mailable
{
    use Queueable, SerializesModels;

    // La variable sera accessible directement dans la vue HTML
    public function __construct(
        public ContactMessage $contactMessage
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "🔔 Nouveau message : {$this->contactMessage->sujet}",
            replyTo: [$this->contactMessage->email],
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.hotels.contact-message', // Le chemin de la vue HTML
        );
    }
}
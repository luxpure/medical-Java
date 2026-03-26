<?php

namespace App\Mail;

use App\Models\ContactMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ReponseContactMail extends Mailable
{
    use Queueable, SerializesModels;

    public $message;

    /**
     * Créer une nouvelle instance de message
     */
    public function __construct(ContactMessage $message)
    {
        $this->message = $message;
    }

    /**
     * Get the message envelope
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Réponse à votre message - {$this->message->hotel->nom}",
            from: env('MAIL_FROM_ADDRESS'),
            replyTo: $this->message->hotel->email ?? env('MAIL_FROM_ADDRESS')
        );
    }

    /**
     * Get the message content definition
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.hotels.reponse-contact',
            with: [
                'nomClient' => $this->message->nom,
                'sujetOriginal' => $this->message->sujet,
                'messageOriginal' => $this->message->message,
                'reponse' => $this->message->reponse,
                'hotelNom' => $this->message->hotel->nom,
                'hotelEmail' => $this->message->hotel->email,
                'hotelTelephone' => $this->message->hotel->telephone ?? null,
                'repondeurNom' => $this->message->repondeur 
                    ? $this->message->repondeur->prenom . ' ' . $this->message->repondeur->nom
                    : 'L\'équipe ' . $this->message->hotel->nom,
            ]
        );
    }

    /**
     * Get the attachments for the message
     */
    public function attachments(): array
    {
        return [];
    }
}
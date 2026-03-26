<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

// app/Mail/AdminVerificationCodeMail.php
class AdminVerificationCodeMail extends Mailable
{
    use Queueable, SerializesModels;

    public $code;
    public $user;

    public function __construct($code, $user)
    {
        $this->code = $code;
        $this->user = $user;
    }

    public function build()
    {
        return $this->subject('🔐 Votre code de sécurité Admin - HotelConnect')
                    ->view('emails.admin-verification-code')
                    ->with([
                        'code' => $this->code,
                        'user' => $this->user,
                        'expiration' => 10 // minutes
                    ]);
    }
}

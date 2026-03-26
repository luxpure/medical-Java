<?php

namespace App\Mail;

use App\Models\Reservation;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Queue\ShouldQueue; 

class ReservationReminder extends Mailable implements ShouldQueue 
{
    use Queueable, SerializesModels;

    public function __construct(
        public Reservation $reservation,
        public int $daysBeforeCheckIn
    ) {}

    public function build()
    {
        $hotel = $this->reservation->chambre->hotel;
        
        $subject = match($this->daysBeforeCheckIn) {
            1 => "C'est demain ! Votre séjour au {$hotel->nom}",
            default => "Rappel de réservation - {$hotel->nom}"
        };

        // ✅ UTILISER L'EMAIL DE L'HÔTEL
        return $this->from(config('mail.from.address'), $hotel->nom) // ✅ Nom de l'hôtel
                ->replyTo($hotel->email, $hotel->nom)              // ✅ Reply à l'hôtel
                ->subject($subject)
                ->view('emails.reservation-reminder');
    }
}
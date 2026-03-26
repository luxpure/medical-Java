<?php

namespace App\Services\Notification;

use App\Models\Reservation;

class SmsTemplates
{
    /**
     * Template de relance de réservation
     */
    public static function reservationReminder(Reservation $reservation, int $daysBeforeCheckIn): string
    {
        $hotel = $reservation->chambre->hotel;
        $client = $reservation->client;
        $checkInDate = $reservation->date_debut->format('d/m/Y');
        $checkInTime = $hotel->check_in_time ?? '14:00';

        return match($daysBeforeCheckIn) {
            3 => "Bonjour {$client->prenom}, votre séjour au {$hotel->nom} commence dans 3 jours (le {$checkInDate} à partir de {$checkInTime}). Ref: {$reservation->reference}. À bientôt !",
            
            2 => "Rappel : Votre arrivée au {$hotel->nom} est après-demain ({$checkInDate} dès {$checkInTime}). Chambre {$reservation->chambre->numero_chambre}. Ref: {$reservation->reference}",
            
            1 => "C'est demain ! Nous vous attendons au {$hotel->nom} le {$checkInDate} à partir de {$checkInTime}. Chambre {$reservation->chambre->numero_chambre}. Bon voyage ! Tel: {$hotel->telephone}",
            
            default => "Rappel : Votre séjour au {$hotel->nom} approche. Ref: {$reservation->reference}"
        };
    }

    /**
     * Template de confirmation de réservation
     */
    public static function reservationConfirmed(Reservation $reservation): string
    {
        $hotel = $reservation->chambre->hotel;
        $checkInDate = $reservation->date_debut->format('d/m/Y');

        return "Réservation confirmée au {$hotel->nom} ! Arrivée le {$checkInDate}. Ref: {$reservation->reference}. Merci !";
    }

    /**
     * Template d'annulation
     */
    public static function reservationCancelled(Reservation $reservation): string
    {
        $hotel = $reservation->chambre->hotel;

        return "Votre réservation {$reservation->reference} au {$hotel->nom} a été annulée. Pour toute question: {$hotel->telephone}";
    }
}
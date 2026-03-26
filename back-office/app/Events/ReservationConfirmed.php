<?php

namespace App\Events;

use App\Models\Reservation;
use App\Models\Facture;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ReservationConfirmed
{
    use Dispatchable, SerializesModels;

    public $reservation;
    public $facture;
    public $type = 'confirmation';

    public function __construct(Reservation $reservation, ?Facture $facture = null)
    {
        $this->reservation = $reservation;
        $this->facture = $facture;
    }
}

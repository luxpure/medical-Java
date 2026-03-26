<?php
// app/Jobs/SendReservationConfirmationEmail.php

namespace App\Jobs;

use App\Models\Reservation;
use App\Models\Client;
use App\Models\Facture;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;
use App\Mail\ReservationConfirmation;
use Illuminate\Support\Facades\Log;

class SendReservationConfirmationEmail implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $reservation;
    protected $client;
    protected $facture;

    public function __construct(Reservation $reservation, Client $client, Facture $facture)
    {
        $this->reservation = $reservation;
        $this->client = $client;
        $this->facture = $facture;
    }

    public function handle(): void
    {
        try {
            Mail::to($this->client->email)->send(
                new ReservationConfirmation(
                    $this->reservation,
                    $this->client,
                    $this->facture
                )
            );
        } catch (\Exception $e) {
            Log::error('Erreur envoi email confirmation', [
                'reservation_id' => $this->reservation->reservation_id,
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }
}
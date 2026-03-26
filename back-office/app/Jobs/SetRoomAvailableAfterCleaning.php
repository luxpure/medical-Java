<?php

// php artisan make:job SetRoomAvailableAfterCleaning

namespace App\Jobs;

use App\Models\Chambre;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class SetRoomAvailableAfterCleaning implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected Chambre $chambre;

    public function __construct(Chambre $chambre)
    {
        $this->chambre = $chambre;
    }

    public function handle(): void
    {
        // Vérifie que la chambre est toujours en nettoyage
        if ($this->chambre->statut === 'nettoyage') {
            $this->chambre->update(['statut' => 'disponible']);
        }
    }
}

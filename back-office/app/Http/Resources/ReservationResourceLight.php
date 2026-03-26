<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReservationResourceLight extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'reservation_id' => $this->reservation_id,
            'chambre'        => [
                'numero_chambre' => $this->chambre->numero_chambre ?? null,
                'prix_nuitee'    => $this->chambre->prix_nuitee ?? null,
            ],
            'date_debut'     => $this->date_debut,
            'date_fin'       => $this->date_fin,
            'montant_total'  => $this->montant_total,
            'statut'         => $this->statut,
        ];
    }
}

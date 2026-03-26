<?php

namespace App\Http\Resources\Hotel;

use Illuminate\Http\Resources\Json\JsonResource;
use App\Http\Resources\ReservationResourceLight;

class ClientResource extends JsonResource
{
    /**
     * Transforme le client en JSON
     */
    public function toArray($request): array
    {
        // Calculs utiles
        $nbReservations = $this->reservations->count();
        $totalDepense = $this->reservations->sum('montant_total');

        return [
            'client_id'      => $this->client_id,
            'prenom'         => $this->prenom,
            'nom'            => $this->nom,
            'email'          => $this->email,
            'telephone'      => $this->telephone,
            'adresse'        => $this->adresse,
            'ville'          => $this->ville,
            'pays'           => $this->pays,
            'date_naissance' => $this->date_naissance,
            'cni'            => $this->CNI,
            'nb_reservations'=> $nbReservations,
            'total_depense'  => $totalDepense,
            'reservations'   => ReservationResourceLight::collection($this->whenLoaded('reservations')),
        ];
    }
}

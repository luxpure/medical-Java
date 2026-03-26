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
        return [
            'client_id'                  => $this->client_id,
            'prenom'                     => $this->prenom,
            'nom'                        => $this->nom,
            'email'                      => $this->email,
            'telephone'                  => $this->telephone,
            'adresse'                    => $this->adresse,
            'ville'                      => $this->ville,
            'pays'                       => $this->pays,
            'date_naissance'             => $this->date_naissance,
            'cni'                        => $this->CNI,
            // ✅ Utiliser les colonnes calculées par withCount/withSum (filtrées par hôtel)
            // et non pas $this->reservations->count() qui compte TOUTES les réservations
            'nb_reservations'            => $this->nb_reservations ?? 0,
            'total_depense'              => $this->total_depense ?? 0,
            'derniere_reservation'       => $this->derniere_reservation_hotel,
            'reservations'               => ReservationResourceLight::collection(
                                            $this->whenLoaded('reservations')
                                        ),
        ];
    }
}

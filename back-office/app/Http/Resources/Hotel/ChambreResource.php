<?php

namespace App\Http\Resources\Hotel;

use Illuminate\Http\Resources\Json\JsonResource;

class ChambreResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'chambre_id'      => $this->chambre_id,
            'numero_chambre'  => $this->numero_chambre,
            'statut'          => $this->statut,
            'capacite'        => $this->capacite,
            'superficie'      => $this->superficie,
            'prix_nuitee'     => $this->prix_nuitee,

            // Hotel
            'hotel' => $this->hotel ? [
                'id'  => $this->hotel->idHotel,
                'nom' => $this->hotel->nom,
            ] : null,

            // Type de chambre (id + nom)
            'type_chambre' => $this->typeChambre ? [
                'id'  => $this->typeChambre->id,
                'nom' => $this->typeChambre->nom,
            ] : null,

            // Équipements (id + nom)
            'equipements' => $this->equipements->map(function ($equipement) {
                return [
                    'id'  => $equipement->id,
                    'nom' => $equipement->nom,
                ];
            }),

            'images' => $this->images->map(function ($image) {
                return [
                    'id' => $image->id,
                    'image_path' => $image->image_path, // Juste le chemin
                    'image_url' => url('storage/' . $image->image_path), // ✅ URL complète
                    'is_principale' => (bool) $image->is_principale,
                    'created_at' => $image->created_at,
                ];
            }),
        ];
    }
}

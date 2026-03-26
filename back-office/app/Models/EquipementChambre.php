<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class EquipementChambre extends Model
{
    use HasFactory;

    protected $table = 'equipements_chambres';

    protected $fillable = [
        'nom',
    ];

    // Many-to-Many avec les chambres
    public function chambres()
    {
        return $this->belongsToMany(
            Chambre::class,
            'chambre_equipement',
            'equipement_id', // clé de l'équipement dans la table pivot
            'chambre_id',    // clé de la chambre dans la table pivot
            'id',            // clé primaire locale dans EquipementChambre
            'chambre_id'     // clé primaire dans Chambre
        )->withTimestamps();
    }
}

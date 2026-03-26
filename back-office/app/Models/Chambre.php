<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Chambre extends Model
{
    use HasFactory;
    protected $primaryKey = 'chambre_id';
    protected $table = 'chambres';

    protected $fillable = [
        'idHotel',
        'type_chambre_id',
        'numero_chambre',
        'capacite',
        'prix_nuitee',
        'disponibilite_externe',
        'superficie',
        'derniere_mise_a_jour',
        'statut',
        'is_active',
    ];
    
    protected $casts = [
        'derniere_mise_a_jour' => 'datetime',
        'prix_nuitee' => 'float',
    ];

    // Relation avec TypeChambre
    public function typeChambre()
    {
        return $this->belongsTo(TypeChambre::class, 'type_chambre_id');
    }

    // Relation Many-to-Many avec EquipementDeChambre
    public function equipements()
    {
        return $this->belongsToMany(
            EquipementChambre::class,
            'chambre_equipement',
            'chambre_id',    // clé de la chambre dans la table pivot
            'equipement_id', // clé de l'équipement dans la table pivot
            'chambre_id',    // clé primaire locale dans Chambres
            'id'             // clé primaire dans EquipementChambre (normalement id)
        )->withTimestamps();
    }

    // Une chambre peut avoir plusieurs images
    public function images()
    {
        return $this->hasMany(ChambreImage::class, 'chambre_id', 'chambre_id');
    }

    // Pour récupérer facilement l'image principale
    public function imagePrincipale()
    {
        return $this->hasOne(ChambreImage::class, 'chambre_id', 'chambre_id')
                    ->where('is_principale', true);
    }

    // Relation avec l'hôtel
    public function hotel()
    {
        return $this->belongsTo(Hotel::class, 'idHotel');
    }

    public function reservations()
    {
        return $this->hasMany(Reservation::class, 'chambre_id', 'chambre_id');
    }


}

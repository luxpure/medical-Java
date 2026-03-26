<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ParametreTarification extends Model
{
    use HasFactory;

    protected $table = 'parametres_tarification';
    protected $primaryKey = 'id';

    protected $fillable = [
        'entite_type',
        'code_pays',
        'entite_id',
        'type_frais',
        'taux',
        'montant_fixe',
        'mode_calcul',
        's_applique_sur',
        'est_inclus_dans_prix',
        'date_debut',
        'date_fin',
        'est_actif',
        'description',
    ];

    protected $casts = [
        'taux' => 'decimal:2',
        'montant_fixe' => 'decimal:2',
        'est_inclus_dans_prix' => 'boolean',
        'est_actif' => 'boolean',
        'date_debut' => 'date',
        'date_fin' => 'date',
    ];
}
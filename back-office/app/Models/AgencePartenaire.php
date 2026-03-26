<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AgencePartenaire extends Model
{
    use HasFactory;

    protected $table = 'agence_partenaires';
    protected $primaryKey = 'idAgence';

   protected $fillable = [
        'idUtilisateur',
        'nom_commercial',
        'raison_sociale',
        'siret_ou_license',
        'type_agence',
        'adresse_siege',
        'ville',
        'code_postal',
        'pays',
        'telephone',
        'email_commercial',
        'site_web',
        'logo_url',
        'description',
        'statut_validation',
        'nombre_employes',
        'taux_commission_negocie',
        'mode_commission',
        'assujetti_tva',
        'numero_tva',
    ];

    protected $casts = [
        // ✅ AJOUTER CES CASTS
        'taux_commission_negocie' => 'decimal:2',
        'assujetti_tva' => 'boolean',
    ];
    public function user()
    {
        return $this->belongsTo(User::class, 'idUtilisateur', 'idUtilisateur');
    }

    public function client()
    {
        return $this->hasMany(Client::class, 'client_id', 'client_id');
    }

    /**
     * Relation avec les documents
     */
    public function documents()
    {
        return $this->hasMany(DocumentAgence::class, 'idAgence', 'idAgence');
    }

    /**
     * Obtenir les documents valides
     */
    public function documentsValides()
    {
        return $this->hasMany(DocumentAgence::class, 'idAgence', 'idAgence')
            ->where('statut_validation', 'valide');
    }

    /**
     * Obtenir les documents en attente
     */
    public function documentsEnAttente()
    {
        return $this->hasMany(DocumentAgence::class, 'idAgence', 'idAgence')
            ->where('statut_validation', 'en_attente');
    }

    // Relation inverse : une agence peut avoir plusieurs réservations
    public function reservations()
    {
        return $this->hasMany(Reservation::class, 'idAgence', 'idAgence');
    }

     public function factures()
    {
        return $this->hasMany(Facture::class, 'idAgence');
    }
}

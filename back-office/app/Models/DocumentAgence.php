<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class DocumentAgence extends Model
{
    use HasFactory;

    protected $table = 'documents_agence';
    protected $primaryKey = 'documentAgence_id';

    protected $fillable = [
        'idAgence',
        'type_document',
        'nom_document',
        'fichier_url',
        'date_emission',
        'date_expiration',
        'statut_validation',
        'commentaire_validation',
        'date_upload',
    ];

    protected $casts = [
        'date_emission' => 'date',
        'date_expiration' => 'date',
        'date_upload' => 'datetime',
    ];

    /**
     * Relation avec l'agence
     */
    public function agence()
    {
        return $this->belongsTo(AgencePartenaire::class, 'idAgence', 'idAgence');
    }

    /**
     * Vérifier si le document est expiré
     */
    public function isExpire()
    {
        if (!$this->date_expiration) {
            return false;
        }
        return Carbon::parse($this->date_expiration)->isPast();
    }

    /**
     * Vérifier si le document expire bientôt (moins de 30 jours)
     */
    public function expireBientot()
    {
        if (!$this->date_expiration) {
            return false;
        }
        $expiration = Carbon::parse($this->date_expiration);
        $maintenant = Carbon::now();
        return $expiration->isFuture() && $expiration->diffInDays($maintenant) <= 30;
    }

    /**
     * Obtenir le libellé du type de document
     */
    public function getTypeLibelleAttribute()
    {
        $types = [
            'licence' => 'Licence d\'exploitation',
            'assurance' => 'Assurance professionnelle',
            'contrat' => 'Contrat',
            'kbis' => 'KBIS / Registre de commerce',
            'fiscal' => 'Document fiscal',
            'autre' => 'Autre',
        ];

        return $types[$this->type_document] ?? $this->type_document;
    }

    /**
     * Obtenir le statut avec badge coloré
     */
    public function getStatutBadgeAttribute()
    {
        $badges = [
            'en_attente' => ['text' => 'En attente', 'color' => 'yellow'],
            'valide' => ['text' => 'Validé', 'color' => 'green'],
            'rejete' => ['text' => 'Rejeté', 'color' => 'red'],
            'expire' => ['text' => 'Expiré', 'color' => 'gray'],
        ];

        return $badges[$this->statut_validation] ?? $badges['en_attente'];
    }
}
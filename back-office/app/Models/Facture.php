<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Facture extends Model
{
    use HasFactory;

    protected $table = 'factures';
    protected $primaryKey = 'facture_id';

    /**
     * ✅ Colonnes optimisées (montant_paye supprimé)
     */
    protected $fillable = [
        'facture_parent_id',
        'numero_facture',
        'nature',
        'version',
        'reservation_id',
        'idAgence',
        'montant_total',
        'montant_commission',
        'montant_reversé',
        'statut',
        'type_facture',
        'date_facture',
        'currency',
        'pdf_path',
        'pdf_generated_at',
        'notes',
        'montant_ht',
        'montant_tva',
        'taux_tva',
        'montant_taxe_sejour',
        'montant_frais_service',
        'taux_commission_plateforme',
        'taux_commission_agence',
        'montant_commission_agence',
        'detail_tarification',
    ];

    /**
     * 📅 Cast des dates
     */
    protected $casts = [
        'date_facture' => 'datetime',
        'pdf_generated_at' => 'datetime',
        'montant_total' => 'decimal:2',
        'montant_commission' => 'decimal:2',
        'montant_reversé' => 'decimal:2',
        'montant_ht' => 'decimal:2',
        'montant_tva' => 'decimal:2',
        'taux_tva' => 'decimal:2',
        'montant_taxe_sejour' => 'decimal:2',
        'montant_frais_service' => 'decimal:2',
        'taux_commission_plateforme' => 'decimal:2',
        'taux_commission_agence' => 'decimal:2',
        'montant_commission_agence' => 'decimal:2',
        'detail_tarification' => 'array',
    ];

    /**
     * 🔄 Appends
     */
    protected $appends = [
        'montant_paye',
        'montant_restant',
    ];

    // ============================================
    // 🎯 BOOT
    // ============================================
    protected static function booted()
    {
        static::created(function ($facture) {
            if (empty($facture->numero_facture)) {
                $facture->numero_facture = 'FAC-' 
                    . now()->format('Ymd') . '-' 
                    . str_pad($facture->facture_id, 4, '0', STR_PAD_LEFT);
                $facture->save();
            }
        });
    }

    // ============================================
    // 🔗 RELATIONS
    // ============================================

    /**
     * Réservation associée
     */
    public function reservation()
    {
        return $this->belongsTo(Reservation::class, 'reservation_id', 'reservation_id');
    }

    /**
     * Agence partenaire (nullable)
     */
    public function agence()
    {
        return $this->belongsTo(AgencePartenaire::class, 'idAgence', 'idAgence');
    }

    /**
     * Paiements de cette facture
     */
    public function paiements()
    {
        return $this->hasMany(Paiement::class, 'facture_id', 'facture_id');
    }

    /**
     * Facture parente (pour avoir, note de crédit)
     */
    public function factureParente()
    {
        return $this->belongsTo(Facture::class, 'facture_parent_id', 'facture_id');
    }

    /**
     * Factures enfants
     */
    public function facturesEnfants()
    {
        return $this->hasMany(Facture::class, 'facture_parent_id', 'facture_id');
    }

    // ============================================
    // 🧮 ACCESSORS
    // ============================================

    /**
     * ✅ Montant payé (calculé depuis paiements)
     */
    protected function montantPaye(): Attribute
    {
        return Attribute::make(
            get: function () {
                return (float) $this->paiements()
                    ->where('statut', 'réussi')
                    ->sum('montant');
            }
        );
    }

    /**
     * ✅ Montant restant à payer
     */
    protected function montantRestant(): Attribute
    {
        return Attribute::make(
            get: fn () => max(0, (float) $this->montant_total - $this->montant_paye)
        );
    }

    // ============================================
    // 🔍 SCOPES
    // ============================================

    /**
     * Factures provisoires
     */
    public function scopeProvisoires($query)
    {
        return $query->where('nature', 'provisoire');
    }

    /**
     * Factures finales
     */
    public function scopeFinales($query)
    {
        return $query->where('nature', 'finale');
    }

    /**
     * Factures payées
     */
    public function scopePayees($query)
    {
        return $query->where('statut', 'payée');
    }

    /**
     * Factures impayées
     */
    public function scopeImpayees($query)
    {
        return $query->where('statut', 'impayée');
    }

    // ============================================
    // 🛠️ MÉTHODES UTILITAIRES
    // ============================================

    /**
     * Vérifier si facture est payée
     */
    public function estPayee(): bool
    {
        return $this->montant_paye >= $this->montant_total;
    }

    /**
     * Vérifier si partiellement payée
     */
    public function estPartiellementPayee(): bool
    {
        return $this->montant_paye > 0 && $this->montant_paye < $this->montant_total;
    }

    /**
     * Mettre à jour le statut automatiquement
     */
    public function updateStatut(): void
    {
        if ($this->estPayee()) {
            $this->statut = 'payée';
        } elseif ($this->estPartiellementPayee()) {
            $this->statut = 'partiellement_payée';
        } else {
            $this->statut = 'impayée';
        }

        $this->save();
    }
}

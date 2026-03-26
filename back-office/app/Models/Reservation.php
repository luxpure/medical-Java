<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Reservation extends Model
{
    use HasFactory;

    protected $primaryKey = 'reservation_id';

    /**
     * ✅ Colonnes nettoyées (plus de redondances)
     */
    protected $fillable = [
        'idAgence',
        'chambre_id',
        'client_id',   
        'reference',
        'nombre_personnes',
        'date_debut',
        'date_fin',
        'statut',
        'date_confirmation',
        'date_checkin',
        'date_checkout',
        'source_reservation',
        'mode_paiement',
        'politique_paiement',
        'notes',
        'prix_nuitee_ht',
        'prix_nuitee_ttc',
        'nombre_nuits',
        'montant_ht',
        'montant_tva',
        'montant_ttc',
        'montant_commission_plateforme',
        'montant_commission_agence',
        'montant_reversement_hotel',
        'detail_calcul',
    ];

    /**
     * 📅 Cast des dates
     */
    protected $casts = [
        'date_debut' => 'date',
        'date_fin' => 'date',
        'date_confirmation' => 'datetime',
        'date_checkin' => 'datetime',
        'date_checkout' => 'datetime',
        'prix_nuitee_ht' => 'decimal:2',
        'prix_nuitee_ttc' => 'decimal:2',
        'montant_ht' => 'decimal:2',
        'montant_tva' => 'decimal:2',
        'montant_ttc' => 'decimal:2',
        'montant_commission_plateforme' => 'decimal:2',
        'montant_commission_agence' => 'decimal:2',
        'montant_reversement_hotel' => 'decimal:2',
        'detail_calcul' => 'array',
    ];

    /**
     * 🔄 Appends - Attributs calculés disponibles automatiquement
     */
    protected $appends = [
        'montant_total',
        'montant_paye',
        'statut_paiement',
        'montant_restant',
    ];

    // ============================================
    // 🎯 BOOT - Génération automatique référence
    // ============================================
    protected static function booted()
    {
        static::created(function ($reservation) {
            if (empty($reservation->reference)) {
                $reservation->reference = 'RES-' 
                    . now()->format('Ymd') . '-' 
                    . str_pad($reservation->reservation_id, 4, '0', STR_PAD_LEFT);
                $reservation->save();
            }
        });
    }

    // ============================================
    // 🔗 RELATIONS
    // ============================================

    /**
     * Chambre réservée
     */
    public function chambre()
    {
        return $this->belongsTo(Chambre::class, 'chambre_id', 'chambre_id');
    }

    /**
     * Agence partenaire (nullable)
     */
    public function agence()
    {
        return $this->belongsTo(AgencePartenaire::class, 'idAgence', 'idAgence');
    }

    /**
     * Client
     */
    public function client()
    {
        return $this->belongsTo(Client::class, 'client_id', 'client_id');
    }

    /**
     * Factures (provisoire + finale)
     */
    public function factures()
    {
        return $this->hasMany(Facture::class, 'reservation_id', 'reservation_id');
    }

    /**
     * Extras/Services additionnels
     */
    public function extras()
    {
        return $this->hasMany(Extra::class, 'reservation_id', 'reservation_id');
    }

    /**
     * Paiements (via factures)
     */
    public function paiements()
    {
        return $this->hasManyThrough(
            Paiement::class,
            Facture::class,
            'reservation_id',
            'facture_id',
            'reservation_id',
            'facture_id'
        );
    }

    public function services()
    {
        return $this->hasMany(ReservationService::class,'reservation_id','reservation_id');
    }
    


    // ============================================
    // 🧮 ACCESSORS - Attributs Calculés
    // ============================================

    // ============================================
// 🧮 ACCESSORS - Attributs Calculés
// ============================================

/**
 * ✅ Montant total CORRECT (depuis facture avec services)
 */
protected function montantTotal(): Attribute
{
    return Attribute::make(
        get: function () {
            // Charger factures si pas déjà chargées
            if (!$this->relationLoaded('factures')) {
                $this->load('factures');
            }

            // 1️⃣ Chercher facture FINALE
            $factureFinale = $this->factures
                ->where('nature', 'finale')
                ->first();

            if ($factureFinale) {
                // ✅ Utiliser montant_total (inclut services) sinon montant_ttc
                return (float) ($factureFinale->montant_total ?? $factureFinale->montant_ttc ?? 0);
            }

            // 2️⃣ Sinon facture PROVISOIRE
            $factureProvisoire = $this->factures
                ->where('nature', 'provisoire')
                ->first();

            if ($factureProvisoire) {
                return (float) ($factureProvisoire->montant_total ?? $factureProvisoire->montant_ttc ?? 0);
            }

            // 3️⃣ Fallback: montant_ttc de la réservation
            return (float) $this->montant_ttc;
        }
    );
}

/**
 * ✅ Montant payé (somme des paiements réussis uniquement)
 */
protected function montantPaye(): Attribute
{
    return Attribute::make(
        get: function () {
            // Charger les paiements si pas déjà chargés
            if (!$this->relationLoaded('paiements')) {
                $this->load('paiements');
            }

            return (float) $this->paiements
                ->where('statut', 'réussi')
                ->sum('montant');
        }
    );
}

/**
 * ✅ Statut paiement (calculé proprement)
 */
protected function statutPaiement(): Attribute
{
    return Attribute::make(
        get: function () {
            $montantTotal = $this->montant_total;
            $montantPaye = $this->montant_paye;

            if ($montantTotal <= 0) {
                return 'non_payé';
            }

            // Utiliser une marge d'erreur pour les comparaisons de décimaux
            $diff = abs($montantPaye - $montantTotal);
            
            if ($diff < 0.01) { // Considérer comme payé si différence < 1 centime
                return 'payé';
            }

            if ($montantPaye > 0) {
                return 'partiellement_payé';
            }

            return 'non_payé';
        }
    );
}

/**
 * ✅ Montant restant à payer
 */
protected function montantRestant(): Attribute
{
    return Attribute::make(
        get: function () {
            $reste = $this->montant_total - $this->montant_paye;
            // Arrondir pour éviter les problèmes de précision
            return max(0, round($reste, 2));
        }
    );
}

    /**
     * ✅ Commission (depuis facture)
     */
    protected function montantCommission(): Attribute
    {
        return Attribute::make(
            get: function () {
                $facture = $this->factures()
                    ->whereNotNull('montant_commission')
                    ->first();

                return $facture ? (float) $facture->montant_commission : 0.00;
            }
        );
    }

    // ============================================
    // 🔍 SCOPES
    // ============================================

    /**
     * Réservations internes (sans agence)
     */
    public function scopeInternes($query)
    {
        return $query->whereNull('idAgence');
    }

    /**
     * Réservations externes (via agence)
     */
    public function scopeExternes($query)
    {
        return $query->whereNotNull('idAgence');
    }

    /**
     * Réservations avec statut spécifique
     */
    public function scopeStatut($query, $statut)
    {
        return $query->where('statut', $statut);
    }

    /**
     * Réservations avec paiement complet
     */
    public function scopePayees($query)
    {
        return $query->whereHas('paiements', function ($q) {
            $q->where('statut', 'réussi');
        })->get()->filter(function ($reservation) {
            return $reservation->statut_paiement === 'payé';
        });
    }

    // ============================================
    // 🛠️ MÉTHODES UTILITAIRES
    // ============================================

    /**
     * Vérifier si la réservation est payée intégralement
     */
    public function estPayee(): bool
    {
        return $this->statut_paiement === 'payé';
    }

    /**
     * Vérifier si la réservation est partiellement payée
     */
    public function estPartiellementPayee(): bool
    {
        return $this->statut_paiement === 'partiellement_payé';
    }

    /**
     * Nombre de nuits
     */
    public function getNombreNuits(): int
    {
        return $this->date_debut->diffInDays($this->date_fin);
    }

    /**
     * Peut être modifiée ?
     */
    public function peutEtreModifiee(): bool
    {
        return in_array($this->statut, ['en_attente', 'confirmée', 'check-in']);
    }

    /**
     * Peut être annulée ?
     */
    public function peutEtreAnnulee(): bool
    {
        return in_array($this->statut, ['en_attente', 'confirmée']);
    }
}
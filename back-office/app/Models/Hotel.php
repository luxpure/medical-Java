<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Hotel extends Model
{
    use HasFactory;

    protected $primaryKey = 'idHotel';
    
    protected $fillable = [
        'idUtilisateur', 'nom', 'slug', 'description', 'email', 
        'ville', 'pays', 'adresse', 'etoiles', 'telephone',
        
        // ✅ NOUVEAUX CHAMPS COMPLÉMENTAIRES
        'statut', 'date_validation', 'valide_par',
        'raison_sociale', 'registre_commerce', 'identifiant_fiscal', 'numero_tva',
        'site_web', 'fax', 'latitude', 'longitude', 'prix_public',
        'check_in_time', 'check_out_time', 'delai_annulation_gratuite',
        'categorie', 'nombre_chambres_total', 'nombre_etages', 'annee_construction',
        'animaux_acceptes', 'frais_animaux', 'conditions_generales',
        'delai_paiement_hotel', 'modalites_paiement',
        'code_pays',
        'taux_tva_defaut',
        'assujetti_tva',
        'taux_commission_accepte',
        'applique_taxe_sejour',
        'montant_taxe_sejour',
    ];

    // ✅ CASTS POUR LES NOUVEAUX TYPES
    protected $casts = [
        'statut' => 'string',
        'date_validation' => 'datetime',
        'animaux_acceptes' => 'boolean',
        'frais_animaux' => 'decimal:2',
        'modalites_paiement' => 'array',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'prix_public' => 'decimal:2',
        'nombre_chambres_total' => 'integer',
        'nombre_etages' => 'integer',
        'delai_paiement_hotel' => 'integer',
        'delai_annulation_gratuite' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'taux_tva_defaut' => 'decimal:2',
        'assujetti_tva' => 'boolean',
        'taux_commission_accepte' => 'decimal:2',
        'applique_taxe_sejour' => 'boolean',
        'montant_taxe_sejour' => 'decimal:2'
    ];

    // Génération auto du slug si vide
    public static function boot()
    {
        parent::boot();

        static::creating(function ($hotel) {
            if (empty($hotel->slug)) {
                $hotel->slug = Str::slug($hotel->nom . ' ' . $hotel->ville);
                
                // Vérifier unicité
                $originalSlug = $hotel->slug;
                $counter = 1;
                while (static::where('slug', $hotel->slug)->exists()) {
                    $hotel->slug = $originalSlug . '-' . $counter;
                    $counter++;
                }
            }
            
            // ✅ VALEURS PAR DÉFAUT POUR LES NOUVEAUX CHAMPS
            if ($hotel->statut === null) {
                $hotel->statut = 'en_attente';
            }
            if ($hotel->categorie === null) {
                $hotel->categorie = 'standard';
            }
            if ($hotel->check_in_time === null) {
                $hotel->check_in_time = '14:00:00';
            }
            if ($hotel->check_out_time === null) {
                $hotel->check_out_time = '12:00:00';
            }
            if ($hotel->delai_annulation_gratuite === null) {
                $hotel->delai_annulation_gratuite = 24;
            }
            if ($hotel->delai_paiement_hotel === null) {
                $hotel->delai_paiement_hotel = 14;
            }
        });
    }

    // ✅ RELATION AVEC LE VALIDATEUR (Super Admin)
    public function validateur()
    {
        return $this->belongsTo(User::class, 'valide_par', 'idUtilisateur');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'idUtilisateur', 'idUtilisateur');
    }

    public function chambres()
    {
        return $this->hasMany(Chambre::class, 'idHotel', 'idHotel');
    }
    
    public function typesChambre()
    {
        return $this->hasMany(TypeChambre::class, 'hotel_id', 'idHotel');
    }

    public function equipements()
    {
        return $this->belongsToMany(Equipement::class, 'hotel_equipement', 'hotel_id', 'equipement_id');
    }
    // cette methode il faux le chnager aprés 
    public function services()
    {
        return $this->belongsToMany(Service::class, 'hotel_service', 'hotel_id', 'service_id');
    }

    public function servicesExtras()
    {
        return $this->hasMany(HotelServices::class, 'hotel_id', 'idHotel');
    }
    public function images()
    {
        return $this->hasMany(HotelImage::class, 'hotel_id', 'idHotel');
    }

    // ✅ SCOPES UTILES POUR LES NOUVEAUX CHAMPS
    public function scopeActifs($query)
    {
        return $query->where('statut', 'actif');
    }

    public function scopeEnAttente($query)
    {
        return $query->where('statut', 'en_attente');
    }

    public function scopeParCategorie($query, $categorie)
    {
        return $query->where('categorie', $categorie);
    }

    public function scopeAvecAnimaux($query)
    {
        return $query->where('animaux_acceptes', true);
    }

    // ✅ ACCESSORS POUR FORMATER LES DONNÉES
    public function getCheckInTimeAttribute($value)
    {
        return $value ? substr($value, 0, 5) : '14:00'; // Format HH:MM
    }

    public function getCheckOutTimeAttribute($value)
    {
        return $value ? substr($value, 0, 5) : '12:00'; // Format HH:MM
    }

    public function getFraisAnimauxFormattedAttribute()
    {
        return $this->frais_animaux ? number_format($this->frais_animaux, 2) . ' MAD' : null;
    }

    // ✅ MUTATORS POUR NETTOYER LES DONNÉES
    public function setSiteWebAttribute($value)
    {
        if ($value && !Str::startsWith($value, ['http://', 'https://'])) {
            $value = 'https://' . $value;
        }
        $this->attributes['site_web'] = $value;
    }

    public function setModalitesPaiementAttribute($value)
    {
        if (is_array($value)) {
            $this->attributes['modalites_paiement'] = json_encode($value);
        }
    }
}
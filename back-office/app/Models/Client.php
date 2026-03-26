<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class Client extends Model
{
    use HasFactory;

    protected $table = 'clients';
    protected $primaryKey = 'client_id';
    public $timestamps = true;

    // 🔒 Autoriser les colonnes modifiables
    protected $fillable = [
        'agence_id',
        'prenom',
        'nom',
        'email',
        'telephone',
        'adresse',
        'ville',
        'pays',
        'nationalite',
        'date_naissance',
        'CNI',
        'type_document',
        'points_fidelite',
        'derniere_reservation',
        'total_reservations',
        'statut',
        'preferences',
        'notes'
    ];

    public function agence()
    {
        return $this->belongsTo(AgencePartenaire::class, 'agence_id');
    }
    // 🧭 Relation : un client peut avoir plusieurs réservations
    public function reservations()
    {
        return $this->hasMany(Reservation::class, 'client_id', 'client_id');
    }

    // 🧩 Accesseur pratique : nom complet
    public function getNomCompletAttribute()
    {
        return trim("{$this->prenom} {$this->nom}");
    }

      public function scopeForHotel(Builder $query, int $hotelId): Builder
    {
        return $query->whereHas('reservations.chambre', fn($q) => $q->where('idHotel', $hotelId));
    }

    // Scope pour recherche par mot-clé
    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        if (!$term) return $query;

        return $query->where(fn($q) => 
            $q->where('nom', 'like', "%$term%")
              ->orWhere('prenom', 'like', "%$term%")
              ->orWhere('email', 'like', "%$term%")
              ->orWhere('telephone', 'like', "%$term%")
              ->orWhere('ville', 'like', "%$term%")
              ->orWhere('cni', 'like', "%$term%")
        );
    }
}

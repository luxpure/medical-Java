<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContactMessage extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * La table associée au modèle.
     */
    protected $table = 'contact_messages';

    /**
     * Les attributs qui peuvent être assignés massivement.
     */
    protected $fillable = [
        'nom',
        'email',
        'telephone',
        'hotel_id',
        'type_demande',
        'sujet',
        'message',
        'date_arrivee',
        'date_depart',
        'nombre_personnes',
        'statut',
        'lu_at',
        'traite_par',
        'reponse',
        'repondu_at',
        'ip_address',
        'user_agent',
        'langue',
        'priorite',
        'notes_internes',
    ];

    /**
     * Les attributs qui doivent être castés (convertis).
     */
    protected $casts = [
        'date_arrivee' => 'date',
        'date_depart' => 'date',
        'lu_at' => 'datetime',
        'repondu_at' => 'datetime',
        'nombre_personnes' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    protected $attributes = [
        'statut' => 'nouveau'  // Valeur par défaut
    ];

    // =====================================================
    // 🔗 RELATIONS
    // =====================================================

    /**
     * Récupère l'hôtel destinataire du message.
     */
    public function hotel(): BelongsTo
    {
        return $this->belongsTo(Hotel::class, 'hotel_id', 'idHotel');
    }

    /**
     * Récupère l'utilisateur (employé/admin) qui a traité ce message.
     */
    public function gestionnaire(): BelongsTo
    {
        return $this->belongsTo(User::class, 'traite_par', 'idUtilisateur');
    }

    // =====================================================
    // 🔍 SCOPES (Filtres réutilisables)
    // =====================================================

    /**
     * Scope pour les messages non lus (nouveaux).
     */
    public function scopeNouveaux($query)
    {
        return $query->where('statut', 'nouveau');
    }

    /**
     * Scope pour les messages de haute priorité.
     */
    public function scopePrioritaires($query)
    {
        return $query->whereIn('priorite', ['haute', 'urgente']);
    }

    /**
     * Scope pour filtrer par hôtel.
     */
    public function scopePourHotel($query, $hotelId)
    {
        return $query->where('hotel_id', $hotelId);
    }

    // =====================================================
    // ✨ ACCESSEURS / MÉTHODES D'AIDE
    // =====================================================

    /**
     * Vérifie si le message a déjà été lu.
     */
    public function isLu(): bool
    {
        return $this->lu_at !== null;
    }

    /**
     * Marquer le message comme lu.
     */
    public function marquerCommeLu()
    {
        return $this->update([
            'lu_at' => now(),
            'statut' => $this->statut === 'nouveau' ? 'lu' : $this->statut
        ]);
    }
}
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Paiement extends Model
{
    use HasFactory;

    protected $table = 'paiements';
    protected $primaryKey = 'paiement_id';

    protected $fillable = [
        'facture_id',
        'montant',
        'methode',
        'statut',
        'transaction_ref',
        'date_paiement',
        'meta',
    ];

    /**
     * 📅 Cast des attributs
     */
    protected $casts = [
        'date_paiement' => 'datetime',
        'montant' => 'decimal:2',
        'meta' => 'array', // JSON
    ];

    // ============================================
    // 🔗 RELATIONS
    // ============================================

    /**
     * Facture associée
     */
    public function facture()
    {
        return $this->belongsTo(Facture::class, 'facture_id', 'facture_id');
    }

    /**
     * Réservation (via facture)
     */
    public function reservation()
    {
        return $this->hasOneThrough(
            Reservation::class,
            Facture::class,
            'facture_id',
            'reservation_id',
            'facture_id',
            'reservation_id'
        );
    }

    // ============================================
    // 🔍 SCOPES
    // ============================================

    /**
     * Paiements réussis
     */
    public function scopeReussis($query)
    {
        return $query->where('statut', 'réussi');
    }

    /**
     * Paiements en attente
     */
    public function scopeEnAttente($query)
    {
        return $query->where('statut', 'en_attente');
    }

    /**
     * Paiements échoués
     */
    public function scopeEchoues($query)
    {
        return $query->where('statut', 'échoué');
    }

    /**
     * Par méthode de paiement
     */
    public function scopeParMethode($query, string $methode)
    {
        return $query->where('methode', $methode);
    }

    // ============================================
    // 🛠️ MÉTHODES UTILITAIRES
    // ============================================

    /**
     * Marquer comme réussi
     */
    public function marquerReussi(): void
    {
        $this->statut = 'réussi';
        $this->date_paiement = now();
        $this->save();

        // Mettre à jour le statut de la facture
        $this->facture->updateStatut();
    }

    /**
     * Marquer comme échoué
     */
    public function marquerEchoue(string $raison): void
    {
        $this->statut = 'échoué';
        
        if ($raison) {
            $meta = $this->meta ?? [];
            $meta['raison_echec'] = $raison;
            $this->meta = $meta;
        }

        $this->save();
    }

    /**
     * Vérifier si paiement est réussi
     */
    public function estReussi(): bool
    {
        return $this->statut === 'réussi';
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AdminVerificationCode extends Model
{
    use HasFactory;

    // 🔹 Clé primaire personnalisée
    protected $primaryKey = 'idCodeVerification';
    public $incrementing = true;
    protected $keyType = 'int';

    // 🔹 Champs autorisés
    protected $fillable = [
        'idUtilisateur',
        'code',
        'estUtilise',
        'expireLe'
    ];

    // 🔹 Types de données
    protected $casts = [
        'expireLe' => 'datetime',
        'estUtilise' => 'boolean'
    ];

    // 🔹 Relation avec l'utilisateur
    public function user()
    {
        return $this->belongsTo(User::class, 'idUtilisateur', 'idUtilisateur');
    }

    // 🔹 Vérifier si le code est encore valide
    public function estValide()
    {
        return !$this->estUtilise && $this->expireLe->isFuture();
    }

    // 🔹 Marquer comme utilisé
    public function marquerUtilise()
    {
        $this->update(['estUtilise' => true]);
    }

    // 🔹 Scope pour les codes valides
    public function scopeValide($query)
    {
        return $query->where('estUtilise', false)
                     ->where('expireLe', '>', now());
    }
}
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Contracts\Auth\MustVerifyEmail;

class User extends Authenticatable implements MustVerifyEmail
{
    use HasApiTokens, HasFactory, Notifiable;

    // 🔹 Clé primaire personnalisée
    protected $primaryKey = 'idUtilisateur';
    public $incrementing = true;
    protected $keyType = 'int';

    // 🔹 Champs autorisés pour l'API
    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'telephone',
        'password',
        'role',
        'status', 
    ];

    // 🔹 Champs cachés
    protected $hidden = [
        'password',
        'remember_token',
    ];

    // 🔹 Types de données
    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    // 🔹 Indique à Laravel quelle colonne utiliser comme identifiant
    public function getAuthIdentifierName()
    {
        return 'idUtilisateur';
    }

    // 🔹 Vérifie le rôle de l'utilisateur
    public function hasRole(string $role): bool
    {
        return $this->role === $role;
    }

    // 🔹 Relation avec AgencePartenaire (un utilisateur peut avoir une agence)
    public function agencePartenaire()
    {
        return $this->hasOne(AgencePartenaire::class, 'idUtilisateur', 'idUtilisateur');
    }

    // 🔹 Relation avec Hotel (un utilisateur peut avoir un hôtel)
    public function hotel()
    {
        return $this->hasOne(Hotel::class, 'idUtilisateur', 'idUtilisateur');
    }

    // 🔹 Mutateur pour hasher le mot de passe automatiquement
    public function setPasswordAttribute($value)
    {
        $this->attributes['password'] = bcrypt($value);
    }

    /**
     * 🔹 Notifications que l’utilisateur a reçues
     */
   public function notificationsRecues()
    {
        return $this->hasMany(Notification::class, 'idUtilisateur', 'idUtilisateur');
    }

    /**
     * 🔹 Notifications que l’utilisateur a envoyées
     */
    public function notificationsEnvoyees()
    {
        return $this->hasMany(Notification::class, 'sender_id', 'idUtilisateur');
    }
}

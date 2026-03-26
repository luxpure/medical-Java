<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Notification extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'notifications';
    protected $primaryKey = 'notification_id';

    protected $fillable = [
        'idUtilisateur',
        'sender_id',
        'type',
        'status',
        'titre',
        'message',
        'data',
        'notifiable_type',
        'notifiable_id',
        'read_at',
    ];

    protected $casts = [
        'data' => 'array',
        'read_at' => 'datetime',
    ];

    /**
     * 🔹 Relation : l'utilisateur destinataire
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'idUtilisateur', 'idUtilisateur');
    }

    /**
     * 🔹 Relation : l'expéditeur
     */
    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id', 'idUtilisateur');
    }

    /**
     * 🔹 Relation polymorphique (Reservation, Facture, etc.)
     */
    public function notifiable()
    {
        return $this->morphTo();
    }

    /**
     * 🔹 Vérifier si la notification est lue
     */
    public function isRead(): bool
    {
        return !is_null($this->read_at);
    }

    /**
     * 🔹 Scope : récupérer uniquement les notifications non lues
     */
    public function scopeUnread($query)
    {
        return $query->whereNull('read_at');
    }
}

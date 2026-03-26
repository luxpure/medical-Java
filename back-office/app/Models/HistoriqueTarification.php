<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HistoriqueTarification extends Model
{
    use HasFactory;

    protected $table = 'historique_tarification';
    protected $primaryKey = 'id';

    protected $fillable = [
        'reservation_id',
        'facture_id',
        'action',
        'montant_avant',
        'montant_apres',
        'parametres_appliques',
        'effectue_par',
    ];

    protected $casts = [
        'montant_avant' => 'decimal:2',
        'montant_apres' => 'decimal:2',
        'parametres_appliques' => 'array',
        'date_action' => 'datetime',
    ];

    public function reservation()
    {
        return $this->belongsTo(Reservation::class, 'reservation_id', 'reservation_id');
    }

    public function facture()
    {
        return $this->belongsTo(Facture::class, 'facture_id', 'facture_id');
    }

    public function utilisateur()
    {
        return $this->belongsTo(User::class, 'effectue_par', 'idUtilisateur');
    }
}
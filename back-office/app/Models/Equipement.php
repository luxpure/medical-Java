<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Equipement extends Model
{
    protected $fillable = ['nom'];

    public function hotels()
    {
        return $this->belongsToMany(Hotel::class, 'hotel_equipement', 'equipement_id', 'hotel_id');
    }
}

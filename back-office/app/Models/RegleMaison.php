<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RegleMaison extends Model
{
    protected $table = 'regles_maison';
    protected $fillable = ['nom'];

    public function hotels()
    {
        return $this->belongsToMany(Hotel::class, 'hotel_regle', 'regle_id', 'hotel_id')
                    ->withPivot('valeur');
    }
}

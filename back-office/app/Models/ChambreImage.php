<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ChambreImage extends Model
{
    use HasFactory;

    protected $fillable = [
        'chambre_id',
        'image_path',
        'is_principale',
    ];

    public function chambre()
    {
        return $this->belongsTo(Chambre::class, 'chambre_id', 'chambre_id');
    }
}

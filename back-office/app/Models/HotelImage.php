<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HotelImage extends Model
{
    protected $fillable = ['hotel_id', 'image_path', 'is_primary'];

    protected $appends = ['url']; // 🔥 auto ajouté dans JSON

    public function hotel()
    {
        return $this->belongsTo(Hotel::class, 'hotel_id', 'idHotel');
    }

    public function getUrlAttribute()
    {
        return asset($this->image_path); // génère une URL complète
    }
}

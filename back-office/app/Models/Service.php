<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $fillable = ['nom'];

    public function hotels()
    {
        return $this->belongsToMany(Hotel::class, 'hotel_service', 'service_id', 'hotel_id');
    }
}

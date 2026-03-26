<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ServiceCategory extends Model
{
    protected $table = 'service_categories';

    protected $fillable = [
        'name',
        'label',
        'description',
        'icon',
    ];

    // Relations
    public function services(): HasMany
    {
        return $this->hasMany(HotelServices::class, 'category_id');
    }

    public function activeServices(): HasMany
    {
        return $this->hasMany(HotelServices::class, 'category_id')
                    ->where('is_active', true);
    }

    // Scopes
    public function scopeWithServiceCount($query)
    {
        return $query->withCount('services');
    }

    // Accessors
    public function getIconUrlAttribute()
    {
        return $this->icon ? asset("icons/{$this->icon}.svg") : null;
    }
}
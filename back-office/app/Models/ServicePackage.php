<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ServicePackage extends Model
{
    protected $table = 'service_packages';

    protected $fillable = [
        'hotel_id',
        'code',
        'name',
        'description',
        'original_price',
        'package_price',
        'validity_days',
        'max_usage',
        'current_usage',
        'is_active',
        'start_date',
        'end_date',
        'image',
        'terms_conditions',
    ];

    protected $casts = [
        'original_price' => 'decimal:2',
        'package_price' => 'decimal:2',
        'is_active' => 'boolean',
        'start_date' => 'date',
        'end_date' => 'date',
        'validity_days' => 'integer',
        'max_usage' => 'integer',
        'current_usage' => 'integer',
    ];

    protected $appends = ['savings', 'discount_percentage', 'is_available'];

    // Relations
    public function hotel(): BelongsTo
    {
        return $this->belongsTo(Hotel::class, 'hotel_id', 'idHotel');
    }

    public function services(): BelongsToMany
    {
        return $this->belongsToMany(
            HotelServices::class,
            'package_services',
            'package_id',
            'service_id',
            'id',
            'services_id'
        )->withPivot('quantity', 'display_order')
          ->orderBy('display_order');
    }

    public function packageServices(): HasMany
    {
        return $this->hasMany(PackageService::class, 'package_id');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeAvailable($query)
    {
        return $query->where('is_active', true)
                    ->where(function($q) {
                        $q->whereNull('start_date')
                          ->orWhere('start_date', '<=', now());
                    })
                    ->where(function($q) {
                        $q->whereNull('end_date')
                          ->orWhere('end_date', '>=', now());
                    })
                    ->where(function($q) {
                        $q->whereNull('max_usage')
                          ->orWhereRaw('current_usage < max_usage');
                    });
    }

    public function scopeForHotel($query, $hotelId)
    {
        return $query->where('hotel_id', $hotelId);
    }

    // Methods
    public function incrementUsage()
    {
        $this->increment('current_usage');
        return $this;
    }

    public function canBeUsed()
    {
        return $this->is_available;
    }

    // Accessors
    public function getSavingsAttribute()
    {
        return round($this->original_price - $this->package_price, 2);
    }

    public function getDiscountPercentageAttribute()
    {
        if ($this->original_price == 0) {
            return 0;
        }
        return round(($this->savings / $this->original_price) * 100, 2);
    }

    public function getIsAvailableAttribute()
    {
        if (!$this->is_active) {
            return false;
        }

        if ($this->start_date && now()->lt($this->start_date)) {
            return false;
        }

        if ($this->end_date && now()->gt($this->end_date)) {
            return false;
        }

        if ($this->max_usage && $this->current_usage >= $this->max_usage) {
            return false;
        }

        return true;
    }

    public function getImageUrlAttribute()
    {
        return $this->image ? asset("storage/packages/{$this->image}") : null;
    }
}
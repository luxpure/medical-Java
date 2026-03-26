<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Carbon\Carbon;

class HotelServices extends Model
{
    protected $table = 'hotel_services';
    protected $primaryKey = 'services_id';

    protected $fillable = [
        'hotel_id',
        'category_id',
        'name',
        'description',
        'price',
        'currency',
        'duration',
        'per_person',
        'max_quantity',
        'is_popular',
        'is_active',
        'available_days',
        'available_hours',
        'images',
        'terms_conditions',
    ];

    protected $casts = [
        'available_days' => 'array',
        'available_hours' => 'array',
        'images' => 'array',
        'is_active' => 'boolean',
        'is_popular' => 'boolean',
        'per_person' => 'boolean',
        'price' => 'decimal:2',
        'duration' => 'integer',
        'max_quantity' => 'integer',
    ];

    protected $appends = ['formatted_price'];

    // Relations
    public function hotel(): BelongsTo
    {
        return $this->belongsTo(Hotel::class, 'hotel_id', 'idHotel');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ServiceCategory::class, 'category_id');
    }

    public function reservationServices(): HasMany
    {
        return $this->hasMany(ReservationService::class, 'service_id', 'services_id');
    }

    public function availability(): HasMany
    {
        return $this->hasMany(ServiceAvailability::class, 'service_id', 'services_id');
    }

    public function pricingRules(): HasMany
    {
        return $this->hasMany(ServicePricingRule::class, 'service_id', 'services_id')
                    ->orderBy('priority');
    }

    public function packages(): BelongsToMany
    {
        return $this->belongsToMany(
            ServicePackage::class,
            'package_services',
            'service_id',
            'package_id',
            'services_id',
            'id'
        )->withPivot('quantity', 'display_order');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopePopular($query)
    {
        return $query->where('is_popular', true);
    }

    public function scopeByCategory($query, $categoryId)
    {
        return $query->where('category_id', $categoryId);
    }
    
    public function scopeAvailableOnDay($query, $day)
    {
        return $query->whereJsonContains('available_days', strtolower($day));
    }

    public function scopeSearch($query, $search)
    {
        return $query->where(function($q) use ($search) {
            $q->where('name', 'LIKE', "%{$search}%")
              ->orWhere('description', 'LIKE', "%{$search}%");
        });
    }

    public function scopeWithAvailability($query, $date)
    {
        return $query->with(['availability' => function($q) use ($date) {
            $q->where('date', $date)
              ->where('is_blocked', false)
              ->whereRaw('capacity > booked');
        }]);
    }

    // Methods
    public function isAvailableOnDate($date)
    {
        if (!$this->is_active) {
            return false;
        }

        $date = $date instanceof Carbon ? $date : Carbon::parse($date);
        $dayName = strtolower($date->format('l'));
        
        return in_array($dayName, $this->available_days ?? []);
    }

    public function getPriceForDate($date, $time = null, $quantity = 1)
    {
        $basePrice = $this->price;
        $date = $date instanceof Carbon ? $date : Carbon::parse($date);
        $advanceDays = now()->diffInDays($date, false);

        // Appliquer les règles de tarification actives
        $rules = $this->pricingRules()
            ->where('is_active', true)
            ->get();

        foreach ($rules as $rule) {
            if ($rule->appliesTo($date, $time, $quantity, $advanceDays)) {
                $basePrice = $rule->calculatePrice($basePrice);
            }
        }

        return round($basePrice, 2);
    }

    public function getAvailableSlots($date)
    {
        if (!$this->isAvailableOnDate($date)) {
            return collect([]);
        }

        $date = $date instanceof Carbon ? $date : Carbon::parse($date);

        $slots = $this->availability()
            ->where('date', $date->format('Y-m-d'))
            ->where('is_blocked', false)
            ->whereRaw('capacity > booked')
            ->get();

        return $slots->map(function($slot) {
            return [
                'id' => $slot->id,
                'time' => Carbon::parse($slot->time)->format('H:i'),
                'available' => $slot->available,
                'capacity' => $slot->capacity,
                'booked' => $slot->booked,
            ];
        });
    }

    public function calculateTax($amount, $taxRate = 20)
    {
        return round($amount * ($taxRate / 100), 2);
    }

    // Accessors
    public function getFormattedPriceAttribute()
    {
        return number_format($this->price, 2) . ' ' . $this->currency;
    }

    public function getMainImageAttribute()
    {
        return $this->images[0] ?? null;
    }

    public function getDurationFormattedAttribute()
    {
        if (!$this->duration) {
            return null;
        }

        $hours = floor($this->duration / 60);
        $minutes = $this->duration % 60;

        if ($hours > 0 && $minutes > 0) {
            return "{$hours}h {$minutes}min";
        } elseif ($hours > 0) {
            return "{$hours}h";
        } else {
            return "{$minutes}min";
        }
    }
}
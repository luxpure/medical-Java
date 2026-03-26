<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Carbon\Carbon;

class ServicePricingRule extends Model
{
    protected $table = 'service_pricing_rules';

    protected $fillable = [
        'service_id',
        'rule_name',
        'rule_type',
        'price_adjustment',
        'adjustment_type',
        'start_date',
        'end_date',
        'days_of_week',
        'time_start',
        'time_end',
        'min_quantity',
        'min_advance_days',
        'priority',
        'is_active',
    ];

    protected $casts = [
        'price_adjustment' => 'decimal:2',
        'start_date' => 'date',
        'end_date' => 'date',
        'days_of_week' => 'array',
        'is_active' => 'boolean',
        'priority' => 'integer',
        'min_quantity' => 'integer',
        'min_advance_days' => 'integer',
    ];

    // Relations
    public function service(): BelongsTo
    {
        return $this->belongsTo(HotelServices::class, 'service_id', 'services_id');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeForService($query, $serviceId)
    {
        return $query->where('service_id', $serviceId);
    }

    public function scopeByType($query, $type)
    {
        return $query->where('rule_type', $type);
    }

    public function scopeOrderedByPriority($query)
    {
        return $query->orderBy('priority', 'asc');
    }

    // Methods
    public function appliesTo($date, $time = null, $quantity = 1, $advanceDays = 0)
    {
        if (!$this->is_active) {
            return false;
        }

        $date = $date instanceof Carbon ? $date : Carbon::parse($date);

        // Vérifier les dates
        if ($this->start_date && $date->lt($this->start_date)) {
            return false;
        }
        if ($this->end_date && $date->gt($this->end_date)) {
            return false;
        }

        // Vérifier le jour de la semaine
        if ($this->days_of_week && !empty($this->days_of_week)) {
            $dayName = strtolower($date->format('l'));
            if (!in_array($dayName, $this->days_of_week)) {
                return false;
            }
        }

        // Vérifier l'heure
        if ($time && $this->time_start && $this->time_end) {
            $timeStr = $time instanceof Carbon ? $time->format('H:i:s') : $time;
            if ($timeStr < $this->time_start || $timeStr > $this->time_end) {
                return false;
            }
        }

        // Vérifier la quantité minimale
        if ($this->min_quantity && $quantity < $this->min_quantity) {
            return false;
        }

        // Vérifier le délai de réservation (early bird)
        if ($this->min_advance_days && $advanceDays < $this->min_advance_days) {
            return false;
        }

        return true;
    }

    public function calculatePrice($basePrice)
    {
        switch ($this->adjustment_type) {
            case 'percentage':
                return $basePrice + ($basePrice * $this->price_adjustment / 100);
            case 'fixed':
                return $basePrice + $this->price_adjustment;
            case 'override':
                return $this->price_adjustment;
            default:
                return $basePrice;
        }
    }

    // Accessors
    public function getRuleTypeLabelAttribute()
    {
        return [
            'weekend' => 'Week-end',
            'season' => 'Saison',
            'time_of_day' => 'Heure de la journée',
            'special_day' => 'Jour spécial',
            'group_discount' => 'Remise groupe',
            'early_bird' => 'Réservation anticipée',
        ][$this->rule_type] ?? $this->rule_type;
    }

    public function getAdjustmentTypeLabelAttribute()
    {
        return [
            'percentage' => 'Pourcentage',
            'fixed' => 'Montant fixe',
            'override' => 'Remplacer le prix',
        ][$this->adjustment_type] ?? $this->adjustment_type;
    }
}
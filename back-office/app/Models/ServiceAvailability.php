<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ServiceAvailability extends Model
{
    protected $table = 'service_availability';

    protected $fillable = [
        'service_id',
        'date',
        'time',
        'capacity',
        'booked',
        'is_blocked',
        'block_reason',
        'blocked_by',
    ];

    protected $casts = [
        'date' => 'date',
        'is_blocked' => 'boolean',
        'capacity' => 'integer',
        'booked' => 'integer',
    ];

    protected $appends = ['available'];

    // Relations
    public function service(): BelongsTo
    {
        return $this->belongsTo(HotelServices::class, 'service_id', 'services_id');
    }

    public function blockedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'blocked_by');
    }

    // Scopes
    public function scopeForService($query, $serviceId)
    {
        return $query->where('service_id', $serviceId);
    }

    public function scopeForDate($query, $date)
    {
        return $query->where('date', $date);
    }

    public function scopeAvailable($query)
    {
        return $query->where('is_blocked', false)
                    ->whereRaw('capacity > booked');
    }

    public function scopeBlocked($query)
    {
        return $query->where('is_blocked', true);
    }

    // Methods

    public function isAvailable($quantity = 1)
    {
        return !$this->is_blocked && ($this->capacity - $this->booked) >= $quantity;
    }

    public function book($quantity = 1)
    {
        if (!$this->isAvailable($quantity)) {
            throw new \Exception(
                "Capacité insuffisante. Disponible: {$this->available}, Demandé: {$quantity}"
            );
        }

        $this->increment('booked', $quantity);
        return $this;
    }

    public function release($quantity = 1)
    {
        $releaseAmount = min($quantity, $this->booked);
        $this->decrement('booked', $releaseAmount);
        return $this;
    }

    public function block($reason = null, $userId = null)
    {
        $this->is_blocked = true;
        $this->block_reason = $reason;
        $this->blocked_by = $userId;
        $this->save();

        return $this;
    }

    public function unblock()
    {
        $this->is_blocked = false;
        $this->block_reason = null;
        $this->blocked_by = null;
        $this->save();

        return $this;
    }

    // Accessors
    public function getAvailableAttribute()
    {
        return max(0, $this->capacity - $this->booked);
    }

    public function getIsFullAttribute()
    {
        return $this->booked >= $this->capacity;
    }

    public function getOccupancyRateAttribute()
    {
        if ($this->capacity == 0) {
            return 0;
        }
        return round(($this->booked / $this->capacity) * 100, 2);
    }
}
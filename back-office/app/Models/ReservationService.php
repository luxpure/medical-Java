<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReservationService extends Model
{
    protected $table = 'reservation_services';

    public $timestamps = false;

    protected $fillable = [
        'reservation_id',
        'service_id',
        'quantity',
        'unit_price',
        'total_price',
        'service_date',
        'service_time',
        'status',
        'notes',
        'created_at',
    ];

    protected $casts = [
        'quantity'     => 'integer',
        'unit_price'   => 'decimal:2',
        'total_price'  => 'decimal:2',
        'service_date' => 'date',
        'service_time' => 'datetime:H:i',
        'created_at'   => 'datetime',
    ];

    public function reservation(): BelongsTo
    {
        return $this->belongsTo(Reservation::class);
    }
    

    public function service(): BelongsTo
    {
        return $this->belongsTo(HotelServices::class, 'service_id');
    }
}

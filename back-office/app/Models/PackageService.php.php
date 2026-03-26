<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PackageService extends Model
{
    protected $table = 'package_services';
    public $timestamps = false;

    protected $fillable = [
        'package_id',
        'service_id',
        'quantity',
        'display_order',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'display_order' => 'integer',
    ];

    // Relations
    public function package(): BelongsTo
    {
        return $this->belongsTo(ServicePackage::class, 'package_id');
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(HotelServices::class, 'service_id', 'services_id');
    }
}
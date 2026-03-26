<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HotelServices extends Model
{
    protected $table = 'hotel_services';
    protected $primaryKey = 'services_id';
    public $incrementing = true;

    protected $casts = [
        'available_days' => 'array',
        'available_hours' => 'array',
        'images' => 'array',
        'is_active' => 'boolean',
        'is_popular' => 'boolean',
    ];

    protected $fillable = [
        'services_id', 'hotel_id', 'name', 'description', 'category', 'price',
        'currency', 'duration', 'per_person', 'max_quantity', 'is_popular',
        'is_active', 'available_days', 'available_hours', 'images',
        'terms_conditions'
    ];

    public function category()
    {
        return $this->belongsTo(ServiceCategory::class, 'category_id');
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServiceCategory extends Model
{
    protected $table = 'service_categories';

    protected $fillable = [
        'name',
        'description',
    ];

    /**
     * Relation : une catégorie possède plusieurs services
     */
    public function services()
    {
        return $this->hasMany(HotelServices::class, 'category_id');
    }
}

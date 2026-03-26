<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class TypeChambre extends Model
{
    use HasFactory;

    protected $table = 'type_chambres';

    protected $fillable = [
        'hotel_id',
        'nom',
        'description',
        'capacite_max',
        'prix_base',
        'image_path',
        'ordre_affichage',
    ];

    protected $casts = [
        'capacite_max' => 'integer',
        'prix_base' => 'decimal:2',
        'ordre_affichage' => 'integer',
    ];

    protected $appends = [
        'image_url',
    ];

    /**
     * 🏠 Relation : Un type peut avoir plusieurs chambres
     */
    public function chambres()
    {
        return $this->hasMany(Chambre::class, 'type_chambre_id');
    }

    /**
     * 🏨 Relation : Le type appartient à un hôtel
     */
    public function hotel()
    {
        return $this->belongsTo(Hotel::class, 'hotel_id', 'idHotel');
    }

    /**
     * 🖼️ Accessor : URL complète de l'image
     */
    public function getImageUrlAttribute()
    {
        if ($this->image_path) {
            return asset('storage/' . $this->image_path);
        }
        
        return asset('storage/type_chambres/default.jpg');
    }

    /**
     * 🔍 Scope : Ordonner par ordre d'affichage
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('ordre_affichage', 'asc')
                     ->orderBy('nom', 'asc');
    }

    /**
     * 🔍 Scope : Types avec chambres
     */
    public function scopeWithRooms($query)
    {
        return $query->has('chambres');
    }

    /**
     * 🔍 Scope : Types sans chambres
     */
    public function scopeWithoutRooms($query)
    {
        return $query->doesntHave('chambres');
    }
}
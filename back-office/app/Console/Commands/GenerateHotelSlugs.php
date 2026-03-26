<?php
// app/Console/Commands/GenerateHotelSlugs.php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Hotel;
use Illuminate\Support\Str;

class GenerateHotelSlugs extends Command
{
    protected $signature = 'hotels:generate-slugs';
    protected $description = 'Generate slugs for existing hotels';

    public function handle()
    {
        $hotels = Hotel::whereNull('slug')->get();
        
        $this->info("Génération des slugs pour {$hotels->count()} hôtels...");

        foreach ($hotels as $hotel) {
            $slug = $this->generateUniqueSlug($hotel);
            $hotel->update(['slug' => $slug]);
            
            $this->line("✓ {$hotel->nom} → {$slug}");
        }

        $this->info('Slugs générés avec succès !');
    }

    protected function generateUniqueSlug(Hotel $hotel): string
    {
        $baseSlug = Str::slug($hotel->nom . ' ' . $hotel->ville);
        $slug = $baseSlug;
        $counter = 1;

        while (Hotel::where('slug', $slug)->where('idHotel', '!=', $hotel->idHotel)->exists()) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }

        return $slug;
    }
}
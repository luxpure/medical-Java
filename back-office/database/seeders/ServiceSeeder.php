<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Service;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $items = ['Petit-déjeuner', 'Parking', 'Concierge', 'Service de navette'];

        foreach ($items as $nom) {
            Service::firstOrCreate(['nom' => $nom]);
        }
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TypeChambreSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $types = [
            'Simple',
            'Double',
            'Twin',
            'Triple',
            'Quadruple',
            'Suite',
            'Junior Suite',
            'Executive Suite',
            'Presidential Suite',
            'Studio',
            'Appartement',
            'Chambre familiale',
            'Chambre accessible PMR',
            'Chambre Deluxe',
            'Chambre Premium',
            'Penthouse',
            'Cabana',
            'Villa',
            'Bungalow',
        ];

        foreach ($types as $type) {
            DB::table('type_chambres')->insert([
                'nom' => $type,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $this->command->info(count($types) . " types de chambre insérés !");
    }
}

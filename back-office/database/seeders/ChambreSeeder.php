<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ChambreSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('chambres')->insert([
            [
                'idHotel' => 10,
                'type_chambre_id' => 1, // Exemple : Single
                'numero_chambre' => '101',
                'capacite' => 1,
                'prix_nuitee' => 50.00,
                'disponibilite_externe' => true,
                'superficie' => 18,
                'statut' => 'disponible',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idHotel' => 10,
                'type_chambre_id' => 2, // Exemple : Double
                'numero_chambre' => '102',
                'capacite' => 2,
                'prix_nuitee' => 80.00,
                'disponibilite_externe' => true,
                'superficie' => 25,
                'statut' => 'disponible',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idHotel' => 10,
                'type_chambre_id' => 3, // Exemple : Suite
                'numero_chambre' => '201',
                'capacite' => 4,
                'prix_nuitee' => 200.00,
                'disponibilite_externe' => true,
                'superficie' => 45,
                'statut' => 'maintenance',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idHotel' => 10,
                'type_chambre_id' => 2, // Exemple : Double
                'numero_chambre' => '301',
                'capacite' => 2,
                'prix_nuitee' => 90.00,
                'disponibilite_externe' => true,
                'superficie' => 22,
                'statut' => 'reservee',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}

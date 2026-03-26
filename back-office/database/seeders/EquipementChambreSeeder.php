<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EquipementChambreSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Liste des équipements courants dans une chambre d'hôtel
        $equipements = [
            'Télévision',
            'Climatisation',
            'Wi-Fi',
            'Mini-bar',
            'Coffre-fort',
            'Téléphone',
            'Bureau',
            'Chaise',
            'Table de nuit',
            'Lampe de chevet',
            'Armoires / penderie',
            'Miroir',
            'Salle de bain privée',
            'Douche',
            'Baignoire',
            'Sèche-cheveux',
            'Serviettes',
            'Peignoir',
            'Pantoufles',
            'Cafetière / Bouilloire',
            'Frigo',
            'Machine à café',
            'Balcon / Terrasse',
            'Vue sur mer / ville',
            'Chauffage',
            'Rideaux occultants',
            'Lit bébé (sur demande)',
            'Éclairage réglable',
            'Radio / Station audio',
            'Table à repasser / Fer à repasser',
            'Télécommande TV',
            'Matelas supplémentaire (sur demande)',
            'Oreillers supplémentaires',
            'Station de recharge USB',
            'Diffuseur d’air / purificateur',
            'Planche à repasser',
        ];

        foreach ($equipements as $equipement) {
            DB::table('equipements_chambres')->insert([
                'nom' => $equipement,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $this->command->info(count($equipements) . " équipements de chambre insérés !");
    }
}

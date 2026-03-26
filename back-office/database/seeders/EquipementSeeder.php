<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Equipement;

class EquipementSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            'Restaurant','Service d\'étage','Bar','Réception ouverte 24h/24',
            'Sauna','Centre de remise en forme','Jardin','Terrasse',
            'Chambres non-fumeurs','Navette aéroport','Chambres familiales',
            'Spa et centre de bien-être','Bain à remous/jacuzzi',
            'Connexion Wi-Fi gratuite','Climatisation','Parc aquatique',
            'Borne de recharge pour les véhicules électriques','Piscine',
            'Plage','Salle de reunion','Espace de travail et networking',
        ];

        foreach ($items as $nom) {
            Equipement::firstOrCreate(['nom' => $nom]);
        }
    }
}

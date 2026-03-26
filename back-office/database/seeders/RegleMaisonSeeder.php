<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\RegleMaison;

class RegleMaisonSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            'Animaux',        // valeur attendue: "Acceptés" / "Non acceptés"
            'Check-in',       // ex: "14:00"
            'Check-out',      // ex: "12:00"
        ];

        foreach ($items as $nom) {
            RegleMaison::firstOrCreate(['nom' => $nom]);
        }
    }
}

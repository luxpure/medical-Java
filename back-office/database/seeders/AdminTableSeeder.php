<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AdminTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::create([
        'nom' => 'Super',
        'prenom' => 'Admin',
        'email' => 'admin@saas.com',
        'telephone'=>'0632123454',
        'password' => Hash::make('MotDePasse123!'),
        'role' => 'admin'
    ]);
    }
}

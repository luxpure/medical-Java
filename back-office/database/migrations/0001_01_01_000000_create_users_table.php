<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id('idUtilisateur');          // Clé primaire
            $table->string('nom');                 // Nom de l'utilisateur
            $table->string('prenom');              // Prénom de l'utilisateur
            $table->string('email')->unique();     // Email unique
            $table->string('telephone')->unique(); // Numéro de téléphone unique
            $table->string('password');            // Mot de passe haché
            $table->enum('role', ['hotel', 'agence', 'admin']); // Rôle
             $table->enum('status', ['en_attente', 'actif', 'suspendu', 'rejete'])
              ->default('en_attente');// Statut du compte// Statut du compte
            $table->timestamp('email_verified_at')->nullable();
            $table->rememberToken();               // Pour "remember me"
            $table->timestamps();                  // created_at et updated_at
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};

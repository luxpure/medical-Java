<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Table des équipements des chambres
        Schema::create('equipements_chambres', function (Blueprint $table) {
            $table->id();
            $table->string('nom')->unique();
            $table->timestamps();
        });

        // Table pivot chambre - équipement
        Schema::create('chambre_equipement', function (Blueprint $table) {
            $table->unsignedBigInteger('chambre_id');
            $table->unsignedBigInteger('equipement_id');
            $table->timestamps();

            $table->primary(['chambre_id', 'equipement_id']); // clé composite pour éviter doublons

            // Clés étrangères
            $table->foreign('chambre_id')->references('chambre_id')->on('chambres')->onDelete('cascade');
            $table->foreign('equipement_id')->references('id')->on('equipements_chambres')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('chambre_equipement');
        Schema::dropIfExists('equipements_chambres');
    }
};

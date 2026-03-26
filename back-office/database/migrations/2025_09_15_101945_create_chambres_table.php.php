<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('chambres', function (Blueprint $table) {
            $table->id('chambre_id');
            $table->unsignedBigInteger('idHotel');
            $table->unsignedBigInteger('type_chambre_id')->nullable();
            $table->string('numero_chambre');
            $table->unique(['idHotel', 'numero_chambre']);
            $table->integer('capacite'); // nombre max de personnes
            $table->decimal('prix_nuitee', 8, 2);
            $table->boolean('disponibilite_externe')->default(true);
            $table->float('superficie')->nullable(); // en m²
            $table->timestamp('derniere_mise_a_jour')->useCurrent()->nullable();
            $table->enum('statut', ['disponible', 'reservee', 'maintenance','occupée','nettoyage'])->default('disponible');
            $table->boolean('is_active')->default(true); // utile si tu veux désactiver une chambre
            $table->timestamps();

            // Clés étrangères
            $table->foreign('idHotel')->references('idHotel')->on('hotels')->onDelete('cascade');
            $table->foreign('type_chambre_id')->references('id')->on('type_chambres')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('chambres');
    }
};


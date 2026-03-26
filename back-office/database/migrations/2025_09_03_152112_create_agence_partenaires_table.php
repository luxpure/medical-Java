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
        Schema::create('agence_partenaires', function (Blueprint $table) {
            $table->id('idAgence'); // PK
            $table->unsignedBigInteger('idUtilisateur'); // FK vers users
            $table->string('nom_commercial');
            $table->string('telephone');
            $table->timestamps();

            // Clé étrangère
            $table->foreign('idUtilisateur')
                ->references('idUtilisateur')
                ->on('users')
                ->onDelete('cascade'); // si user supprimé → agence supprimée
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('agence_partenaires');
    }
};

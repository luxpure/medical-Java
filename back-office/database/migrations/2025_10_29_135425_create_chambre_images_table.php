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
        Schema::create('chambre_images', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('chambre_id');
            $table->string('image_path'); // chemin de l'image
            $table->boolean('is_principale')->default(false); // si c'est l'image principale
            $table->timestamps();

            // Clé étrangère
            $table->foreign('chambre_id')
                  ->references('chambre_id')
                  ->on('chambres')
                  ->onDelete('cascade'); // supprime les images si la chambre est supprimée
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('chambre_images');
    }
};

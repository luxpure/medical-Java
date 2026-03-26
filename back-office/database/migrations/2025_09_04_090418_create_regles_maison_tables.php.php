<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('regles_maison', function (Blueprint $table) {
            $table->id();
            $table->string('nom')->unique(); // Ex: "Animaux", "Check-in", "Check-out"
            $table->timestamps();
        });

        Schema::create('hotel_regle', function (Blueprint $table) {
            $table->unsignedBigInteger('hotel_id');
            $table->unsignedBigInteger('regle_id');
            $table->string('valeur')->nullable(); // ex: Oui/Non, "14:00", "12:00"

            $table->foreign('hotel_id')->references('idHotel')->on('hotels')->onDelete('cascade');
            $table->foreign('regle_id')->references('id')->on('regles_maison')->onDelete('cascade');

            $table->primary(['hotel_id', 'regle_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hotel_regle');
        Schema::dropIfExists('regles_maison');
    }
};

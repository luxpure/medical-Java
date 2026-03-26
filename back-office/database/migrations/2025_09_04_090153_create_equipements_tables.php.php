<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('equipements', function (Blueprint $table) {
            $table->id();
            $table->string('nom')->unique();
            $table->timestamps();
        });

        Schema::create('hotel_equipement', function (Blueprint $table) {
            $table->unsignedBigInteger('hotel_id');
            $table->unsignedBigInteger('equipement_id');

            $table->foreign('hotel_id')->references('idHotel')->on('hotels')->onDelete('cascade');
            $table->foreign('equipement_id')->references('id')->on('equipements')->onDelete('cascade');

            $table->primary(['hotel_id', 'equipement_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hotel_equipement');
        Schema::dropIfExists('equipements');
    }
};

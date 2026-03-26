<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('hotels', function (Blueprint $table) {
            $table->id('idHotel');
            $table->unsignedBigInteger('idUtilisateur'); // FK -> users.idUtilisateur
            $table->string('nom');
            $table->string('ville');
            $table->string('pays');
            $table->string('adresse')->nullable();
            $table->tinyInteger('etoiles')->nullable(); // 1..5
            $table->string('telephone')->nullable();
            $table->timestamps();

            $table->foreign('idUtilisateur')
                ->references('idUtilisateur')
                ->on('users')
                ->onDelete('cascade');

            $table->index(['ville', 'pays']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hotels');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('type_chambres', function (Blueprint $table) {
            $table->id();
            $table->string('nom')->unique(); // ex: Simple, Double, Suite, Familiale
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('type_chambres');
    }
};

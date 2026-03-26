<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('extras', function (Blueprint $table) {
            $table->id('extra_id');
            $table->unsignedBigInteger('reservation_id');
            $table->string('description');
            $table->decimal('montant', 10, 2);
            $table->unsignedBigInteger('created_by')->nullable(); // user who added (optionnel)
            $table->timestamps();

            $table->foreign('reservation_id')->references('reservation_id')->on('reservations')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('extras');
    }
};

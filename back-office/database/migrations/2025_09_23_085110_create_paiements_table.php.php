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
        Schema::create('paiements', function (Blueprint $table) {
            $table->id('paiement_id');
            $table->unsignedBigInteger('facture_id');
            $table->decimal('montant', 10, 2);
            $table->string('methode')->nullable(); // CB, ESPECES, VIREMENT, etc
            $table->enum('statut', ['en_attente','réussi','échoué','remboursé'])->default('en_attente');
            $table->string('transaction_ref')->nullable();
            $table->dateTime('date_paiement')->nullable();
            $table->json('meta')->nullable();
            $table->timestamps();

            $table->foreign('facture_id')->references('facture_id')->on('factures')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('paiements');
    }
};

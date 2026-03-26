<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('factures', function (Blueprint $table) {
            $table->id('facture_id');
            $table->string('numero_facture')->unique()->nullable();
            $table->enum('nature', ['provisoire', 'finale'])->default('provisoire');
            $table->integer('version')->default(1);
            // Lien avec la réservation
            $table->unsignedBigInteger('reservation_id');
            $table->unsignedBigInteger('idAgence')->nullable(); // NULL = réservation interne (fait par l'hôtel)
            
            $table->decimal('montant_total', 10, 2);
            $table->decimal('montant_commission', 10, 2)->nullable(); // si commission interne future
            $table->decimal('montant_reversé', 10, 2)->nullable(); // montant net pour l'hôtel

            $table->enum('statut', ['impayée', 'payée', 'annulée','partiellement_payée'])->default('impayée');
            $table->enum('type_facture', ['hotel', 'agence'])->default('hotel'); // ici pour interne = hotel

            $table->dateTime('date_facture')->nullable();
            $table->string('pdf_path')->nullable();
            $table->text('notes')->nullable();

            $table->timestamps();

            // Relations
            $table->foreign('reservation_id')->references('reservation_id')->on('reservations')->cascadeOnDelete();
            $table->foreign('idAgence')->references('idAgence')->on('agence_partenaires')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('factures');
    }
};

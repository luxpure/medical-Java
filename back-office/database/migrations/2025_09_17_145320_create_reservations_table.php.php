<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->id('reservation_id');
            $table->unsignedBigInteger('idAgence')->nullable(); // NULL = réservation interne
            $table->unsignedBigInteger('chambre_id');

             $table->string('reference')->unique()->nullable();

            // Infos client pour réservation interne
            $table->string('client')->nullable();
            $table->string('contact')->nullable();
            $table->string('email')->nullable();
            $table->string('telephone')->nullable();
            $table->integer('nombre_personnes')->default(1);

            $table->date('date_debut');
            $table->date('date_fin');
            $table->enum('statut', ['en_attente','confirmée','annulée','check-in','check-out','confirmée_payée'])
                  ->default('en_attente');

            $table->enum('statut_paiement', ['non_payé','partiellement_payé','payé'])->default('non_payé');
            $table->enum('source_reservation', ['interne','site_web','agence','OTA'])->nullable();
            $table->text('notes')->nullable();
            $table->decimal('montant_total',10,2)->nullable();
            $table->decimal('montant_commission',10,2)->nullable();
            $table->decimal('montant_reversé',10,2)->nullable();

            $table->timestamps();

            // Relations
            $table->foreign('chambre_id')->references('chambre_id')->on('chambres')->cascadeOnDelete();
            $table->foreign('idAgence')->references('idAgence')->on('agence_partenaires')->nullOnDelete();
            
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservations');
    }
};


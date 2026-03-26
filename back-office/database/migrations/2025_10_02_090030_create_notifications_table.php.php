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
        Schema::create('notifications', function (Blueprint $table) {
            $table->id('notification_id'); // Primary Key

            // Destinataire
            $table->unsignedBigInteger('idUtilisateur'); 

            // Expéditeur optionnel
            $table->unsignedBigInteger('sender_id')->nullable();

            // Type et statut
            $table->string('type')->nullable(); // ex: reservation, facture, message
            $table->string('status')->default('sent'); // sent | read | clicked

            // Titre et message
            $table->string('titre')->nullable();
            $table->text('message');

            // Données dynamiques
            $table->json('data')->nullable();

            // Polymorphisme
            $table->string('notifiable_type')->nullable();
            $table->unsignedBigInteger('notifiable_id')->nullable();

            // Date de lecture
            $table->timestamp('read_at')->nullable();

            // Dates Laravel
            $table->timestamps();
            $table->softDeletes(); // suppression logique

            // Relations
            $table->foreign('idUtilisateur')
                  ->references('idUtilisateur')->on('users')
                  ->cascadeOnDelete();

            $table->foreign('sender_id')
                  ->references('idUtilisateur')->on('users')
                  ->nullOnDelete();

            // Index pour les perfs
            $table->index('idUtilisateur');
            $table->index('sender_id');
            $table->index(['notifiable_type', 'notifiable_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};

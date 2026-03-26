<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migration pour la table des messages de contact
 * Permet aux clients/visiteurs de contacter les hôtels
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contact_messages', function (Blueprint $table) {
            $table->id();
            
            // === INFORMATIONS DE L'EXPÉDITEUR ===
            $table->string('nom', 100);
            $table->string('email', 150);
            $table->string('telephone', 20)->nullable();
            
            // === DESTINATAIRE (HÔTEL) ===
            $table->foreignId('hotel_id')
                  ->constrained('hotels', 'idHotel')
                  ->onDelete('cascade');
            
            // === CONTENU DU MESSAGE ===
            $table->enum('type_demande', [
                'information',
                'reservation',
                'modification',
                'annulation',
                'reclamation',
                'autre'
            ])->default('information');
            
            $table->string('sujet', 200);
            $table->text('message');
            
            // === INFORMATIONS DE RÉSERVATION (optionnel) ===
            $table->date('date_arrivee')->nullable();
            $table->date('date_depart')->nullable();
            $table->integer('nombre_personnes')->nullable();
            
            // === STATUT ET TRAITEMENT ===
            $table->enum('statut', [
                'nouveau',
                'lu',
                'en_cours',
                'repondu',
                'clos',
                'archive'
            ])->default('nouveau');
            
            $table->timestamp('lu_at')->nullable();
            $table->foreignId('traite_par')
                  ->nullable()
                  ->constrained('users', 'idUtilisateur')
                  ->onDelete('set null');
            
            $table->text('reponse')->nullable();
            $table->timestamp('repondu_at')->nullable();
            
            // === MÉTADONNÉES ===
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent')->nullable();
            $table->string('langue', 5)->default('fr');
            
            // === PRIORITÉ ===
            $table->enum('priorite', ['basse', 'normale', 'haute', 'urgente'])
                  ->default('normale');
            
            // === NOTES INTERNES ===
            $table->text('notes_internes')->nullable();
            
            $table->timestamps();
            $table->softDeletes(); // Pour archiver sans supprimer
            
            // === INDEX POUR PERFORMANCE ===
            $table->index('hotel_id');
            $table->index('statut');
            $table->index('type_demande');
            $table->index('created_at');
            $table->index(['hotel_id', 'statut']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contact_messages');
    }
};
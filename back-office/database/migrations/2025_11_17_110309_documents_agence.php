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
        Schema::create('documents_agence', function (Blueprint $table) {
            $table->id('documentAgence_id');
            $table->unsignedBigInteger('idAgence');
            
            // Type et informations du document
            $table->enum('type_document', ['licence', 'assurance', 'contrat', 'kbis', 'fiscal', 'autre']);
            $table->string('nom_document', 200);
            $table->string('fichier_url', 255);
            
            // Dates
            $table->date('date_emission')->nullable();
            $table->date('date_expiration')->nullable();
            
            // Validation
            $table->enum('statut_validation', ['en_attente', 'valide', 'rejete', 'expire'])->default('en_attente');
            $table->text('commentaire_validation')->nullable();
            
            $table->timestamp('date_upload')->useCurrent();
            $table->timestamps();
            
            // Clé étrangère
            $table->foreign('idAgence')
                ->references('idAgence')
                ->on('agence_partenaires')
                ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('documents_agence');
    }
};
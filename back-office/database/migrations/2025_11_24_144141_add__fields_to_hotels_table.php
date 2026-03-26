<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('hotels', function (Blueprint $table) {
            // STATUT ET VALIDATION B2B
            $table->enum('statut', ['en_attente', 'actif', 'suspendu', 'rejete'])->default('en_attente');
            $table->timestamp('date_validation')->nullable()->comment('Date de validation par le super admin');
            $table->unsignedBigInteger('valide_par')->nullable()->comment('ID du super admin qui a validé');
            
            // INFORMATIONS JURIDIQUES & FISCALES
            $table->string('raison_sociale', 255)->nullable();
            $table->string('registre_commerce', 100)->nullable();
            $table->string('identifiant_fiscal', 100)->nullable();
            $table->string('numero_tva', 100)->nullable();
            
            // COORDONNÉES PROFESSIONNELLES
            $table->string('site_web', 255)->nullable();
            $table->string('fax', 255)->nullable();
            
            // INFORMATIONS GÉOGRAPHIQUES
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 10, 8)->nullable();
            
            // ✅ GARDER SEULEMENT prix_public comme référence générale
            $table->decimal('prix_public', 10, 2)->default(0)->comment('Prix normal de référence');
            
            // INFORMATIONS DE RÉSERVATION
            $table->time('check_in_time')->default('14:00:00');
            $table->time('check_out_time')->default('12:00:00');
            $table->smallInteger('delai_annulation_gratuite')->default(24)->comment('Heures avant check-in');
            
            // CARACTÉRISTIQUES
            $table->enum('categorie', ['economique', 'standard', 'superieur', 'luxe'])->default('standard');
            $table->smallInteger('nombre_chambres_total')->default(0);
            $table->smallInteger('nombre_etages')->default(1);
            $table->year('annee_construction')->nullable();
            
            // POLITIQUES
            $table->boolean('animaux_acceptes')->default(false);
            $table->decimal('frais_animaux', 8, 2)->nullable();
            $table->text('conditions_generales')->nullable()->comment('CGU spécifiques à l\'hôtel');
            
            // CONFIGURATION PAIEMENT
            $table->smallInteger('delai_paiement_hotel')->default(14)->comment('Jours après fin de mois');
            $table->json('modalites_paiement')->nullable()->comment('Moyens acceptés');

            // INDEX pour optimiser les recherches
            $table->index(['statut', 'categorie']);
            
            // CONTRAINTE FOREIGN KEY pour valide_par
            $table->foreign('valide_par')
                  ->references('idUtilisateur')
                  ->on('users')
                  ->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('hotels', function (Blueprint $table) {
            // Supprimer les contraintes foreign key d'abord
            $table->dropForeign(['valide_par']);
            
            // Supprimer les index
            $table->dropIndex(['statut', 'categorie']);
            
            // Supprimer les colonnes dans l'ordre inverse
            $table->dropColumn([
                'statut',
                'date_validation',
                'valide_par',
                'raison_sociale',
                'registre_commerce',
                'identifiant_fiscal',
                'numero_tva',
                'site_web',
                'fax',
                'latitude',
                'longitude',
                'prix_public', // ✅ Seulement prix_public reste
                'check_in_time',
                'check_out_time',
                'delai_annulation_gratuite',
                'categorie',
                'nombre_chambres_total',
                'nombre_etages',
                'annee_construction',
                'animaux_acceptes',
                'frais_animaux',
                'conditions_generales',
                'delai_paiement_hotel',
                'modalites_paiement'
            ]);
        });
    }
};
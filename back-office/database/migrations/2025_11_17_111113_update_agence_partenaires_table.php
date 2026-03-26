<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('agence_partenaires', function (Blueprint $table) {
            // Ajouter les nouvelles colonnes
            $table->string('raison_sociale', 200)->nullable()->after('nom_commercial');
            $table->string('siret_ou_license', 50)->unique()->nullable()->after('raison_sociale');
            $table->enum('type_agence', ['tour_operator', 'agence_detaillant', 'OTA', 'DMC'])->after('siret_ou_license');

            $table->text('adresse_siege')->after('type_agence');
            $table->string('ville', 100)->after('adresse_siege');
            $table->string('code_postal', 20)->nullable()->after('ville');
            $table->string('pays', 100)->default('Maroc')->after('code_postal');

            $table->string('email_commercial', 150)->nullable()->after('telephone');
            $table->string('site_web', 200)->nullable()->after('email_commercial');

            $table->string('logo_url', 255)->nullable()->after('site_web');
            $table->text('description')->nullable()->after('logo_url');

            $table->enum('statut_validation', ['en_attente', 'valide', 'rejete', 'suspendu'])->default('en_attente')->after('description');

            $table->integer('nombre_employes')->nullable()->after('statut_validation');
        });
    }

    public function down(): void
    {
        Schema::table('agence_partenaires', function (Blueprint $table) {
            // Supprimer les colonnes ajoutées
            $table->dropColumn([
                'raison_sociale',
                'siret_ou_license',
                'type_agence',
                'adresse_siege',
                'ville',
                'code_postal',
                'pays',
                'email_commercial',
                'site_web',
                'logo_url',
                'description',
                'statut_validation',
                'nombre_employes'
            ]);
        });
    }
};

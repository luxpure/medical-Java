<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class UpdateReservationsAndFactures extends Migration
{
    public function up()
    {
        Schema::table('reservations', function (Blueprint $table) {
            if (!Schema::hasColumn('reservations', 'mode_paiement')) {
                $table->enum('mode_paiement', ['sur_place', 'en_ligne', 'agence'])
                      ->default('sur_place')
                      ->after('statut'); // <-- correction ici
            }
            if (!Schema::hasColumn('reservations', 'date_confirmation')) {
                $table->dateTime('date_confirmation')->nullable()->after('mode_paiement');
            }
            if (!Schema::hasColumn('reservations', 'date_checkin')) {
                $table->dateTime('date_checkin')->nullable()->after('date_confirmation');
            }
            if (!Schema::hasColumn('reservations', 'date_checkout')) {
                $table->dateTime('date_checkout')->nullable()->after('date_checkin');
            }
            if (!Schema::hasColumn('reservations', 'montant_paye')) {
                $table->decimal('montant_paye', 10, 2)->default(0);
            }
            if (!Schema::hasColumn('reservations', 'currency')) {
                $table->string('currency', 10)->default('MAD')->after('montant_paye');
            }
            if (!Schema::hasColumn('reservations', 'payment_method')) {
                $table->string('payment_method', 50)->nullable()->after('currency');
            }
            if (!Schema::hasColumn('reservations', 'politique_paiement')) {
                $table->enum('politique_paiement', [
                    'paiement_au_check_out',
                    'paiement_total_avant_arrivee',
                    'acompte_30pct',
                    'aucun_acompte'
                ])->default('paiement_au_check_out')->after('payment_method');
            }
        });

        Schema::table('factures', function (Blueprint $table) {
            if (!Schema::hasColumn('factures', 'facture_parent_id')) {
                $table->unsignedBigInteger('facture_parent_id')->nullable()->after('facture_id');
            }
            if (!Schema::hasColumn('factures', 'montant_paye')) {
                $table->decimal('montant_paye', 10, 2)->default(0)->after('montant_total');
            }
        });

        Schema::table('reservations', function (Blueprint $table) {
            if (Schema::hasColumn('reservations', 'transaction_ref')) {
                $table->index('transaction_ref');
            }
            $table->index('source_reservation');
        });

        try {
            DB::statement('ALTER TABLE factures ADD CONSTRAINT fk_facture_parent FOREIGN KEY (facture_parent_id) REFERENCES factures(facture_id) ON DELETE SET NULL');
        } catch (\Exception $e) {
            // Ignorer si la FK existe déjà
        }
    }

    public function down()
    {
        Schema::table('reservations', function (Blueprint $table) {
            $cols = [
                'politique_paiement',
                'payment_method',
                'currency',
                'montant_paye',
                'date_checkout',
                'date_checkin',
                'date_confirmation',
                'mode_paiement'
            ];
            foreach ($cols as $col) {
                if (Schema::hasColumn('reservations', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::table('factures', function (Blueprint $table) {
            try {
                DB::statement('ALTER TABLE factures DROP FOREIGN KEY fk_facture_parent');
            } catch (\Exception $e) {}
            if (Schema::hasColumn('factures', 'montant_paye')) $table->dropColumn('montant_paye');
            if (Schema::hasColumn('factures', 'facture_parent_id')) $table->dropColumn('facture_parent_id');
        });

        Schema::table('reservations', function (Blueprint $table) {
            try { $table->dropIndex(['transaction_ref']); } catch (\Exception $e) {}
            try { $table->dropIndex(['source_reservation']); } catch (\Exception $e) {}
        });
    }
}

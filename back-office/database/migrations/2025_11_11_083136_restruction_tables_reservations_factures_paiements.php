<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Restructuration des tables pour éviter les redondances
     * 
     * LOGIQUE:
     * - reservations = Données métier (qui, quand, où)
     * - factures = Données financières (montants, commissions)
     * - paiements = Historique transactions (comment payé)
     */
    public function up(): void
    {
        // ============================================
        // 1️⃣ NETTOYER LA TABLE RESERVATIONS
        // ============================================
        Schema::table('reservations', function (Blueprint $table) {
            // Supprimer les colonnes redondantes avec factures
            $table->dropColumn([          // → Va dans factures
                'montant_paye',           // → Calculé depuis paiements    // → Va dans factures       // → Va dans factures       // → Dérivé de factures
                'currency',               // → Va dans factures (si besoin)
                'payment_method',         // → Va dans paiements        // → Va dans paiements
            ]);
        });

        // Nettoyer l'enum statut (supprimer 'confirmée_payée')
        //DB::statement("ALTER TABLE reservations MODIFY COLUMN statut ENUM('en_attente','confirmée','annulée','check-in','check-out') NOT NULL DEFAULT 'en_attente'");

        // ============================================
        // 2️⃣ OPTIMISER LA TABLE FACTURES
        // ============================================
        Schema::table('factures', function (Blueprint $table) {
            // Supprimer montant_paye (sera calculé depuis paiements)
            $table->dropColumn('montant_paye');
            
            // Optionnel: Ajouter currency si besoin multi-devises
            $table->string('currency', 10)->default('MAD')->after('montant_reversé');
        });

        // ============================================
        // 3️⃣ TABLE PAIEMENTS - DÉJÀ OPTIMALE
        // ============================================
        // Rien à modifier, structure correcte !
    }

    /**
     * Rollback (restaurer l'ancienne structure)
     */
    public function down(): void
    {
        // ============================================
        // ROLLBACK RESERVATIONS
        // ============================================
        Schema::table('reservations', function (Blueprint $table) {
            $table->decimal('montant_total', 10, 2)->nullable()->after('notes');
            $table->decimal('montant_paye', 10, 2)->default(0)->after('montant_total');
            $table->decimal('montant_commission', 10, 2)->nullable()->after('politique_paiement');
            $table->decimal('montant_reversé', 10, 2)->nullable()->after('montant_commission');
            $table->enum('statut_paiement', ['non_payé', 'partiellement_payé', 'payé'])->default('non_payé')->after('statut');
            $table->string('currency', 10)->default('MAD')->after('montant_paye');
            $table->string('payment_method', 50)->nullable()->after('currency');
            $table->string('transaction_ref')->nullable()->after('source_reservation');
        });

        // Restaurer l'enum avec confirmée_payée
        //DB::statement("ALTER TABLE reservations MODIFY COLUMN statut ENUM('en_attente','confirmée','annulée','check-in','check-out','confirmée_payée') NOT NULL DEFAULT 'en_attente'");

        // ============================================
        // ROLLBACK FACTURES
        // ============================================
        Schema::table('factures', function (Blueprint $table) {
            $table->decimal('montant_paye', 10, 2)->default(0)->after('montant_total');
            $table->dropColumn('currency');
        });
    }
};
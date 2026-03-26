<?php


use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reservations', function (Blueprint $table) {
            $table->string('stripe_payment_intent_id')->nullable()->unique()->after('reference');
            $table->index('stripe_payment_intent_id');
        });

        Schema::table('factures', function (Blueprint $table) {
            $table->string('stripe_payment_intent_id')->nullable()->after('numero_facture');
            $table->index('stripe_payment_intent_id');
        });
    }

    public function down(): void
    {
        Schema::table('reservations', function (Blueprint $table) {
            $table->dropColumn('stripe_payment_intent_id');
        });

        Schema::table('factures', function (Blueprint $table) {
            $table->dropColumn('stripe_payment_intent_id');
        });
    }
};
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('admin_verification_codes', function (Blueprint $table) {
            $table->id('idCodeVerification');
            
            // 🔥 CORRECTION : Utilisez unsignedBigInteger comme dans users
            $table->unsignedBigInteger('idUtilisateur');
            
            $table->string('code', 6);
            $table->boolean('estUtilise')->default(false);
            $table->timestamp('expireLe');
            $table->timestamps();

            // Clé étrangère
            $table->foreign('idUtilisateur')
                  ->references('idUtilisateur')
                  ->on('users')
                  ->onDelete('cascade');

            // Index
            $table->index(['idUtilisateur', 'estUtilise']);
            $table->index('expireLe');
        });
    }

    public function down()
    {
        Schema::dropIfExists('admin_verification_codes');
    }
};
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('classes', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            // Chaque classe appartient à une école spécifique
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Référence vers la filière de cette classe
            // ex: la classe LOG 1 appartient à la filière BTS Logistique
            $table->foreignId('filiere_id')->constrained('filieres')->onDelete('cascade');

            // Nom de la classe ex: LOG 1, COM 2, INFO 1
            $table->string('nom');

            // Niveau de la classe : 1ere année ou 2eme année
            // ex: 1 pour première année, 2 pour deuxième année
            $table->integer('niveau');

            // Année scolaire de cette classe ex: 2024-2025
            $table->string('annee_scolaire');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('classes');
    }
};
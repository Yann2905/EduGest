<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('salles', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            // Chaque salle appartient à une école spécifique
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Nom de la salle ex: Salle A, Salle Informatique, Amphithéâtre
            $table->string('nom');

            // Capacité maximale de la salle en nombre de candidats
            // Ce chiffre est utilisé pour l'attribution automatique des salles
            $table->integer('capacite');

            // Localisation ou description de la salle
            // ex: Bâtiment Principal 1er étage, Bâtiment B Rez de chaussée
            $table->string('localisation')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('salles');
    }
};
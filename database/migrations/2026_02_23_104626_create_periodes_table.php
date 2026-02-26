<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('periodes', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            // Chaque période appartient à une école spécifique
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Nom de la période ex: 1er Trimestre, 2ème Semestre
            $table->string('nom');

            // Numéro de la période : 1, 2 ou 3
            $table->integer('numero');

            // Type de période : trimestre ou semestre
            // Doit correspondre au système choisi par l'éducateur dans la table ecoles
            $table->enum('type', ['trimestre', 'semestre']);

            // Date de début de la période
            $table->date('date_debut');

            // Date de fin de la période
            $table->date('date_fin');

            // Année scolaire concernée ex: 2024-2025
            $table->string('annee_scolaire');

            // Indique si c'est la période actuellement en cours
            // Une seule période peut être active à la fois par école
            $table->boolean('actif')->default(false);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('periodes');
    }
};
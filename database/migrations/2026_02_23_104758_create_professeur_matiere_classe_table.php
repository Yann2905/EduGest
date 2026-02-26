<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('professeur_matiere_classe', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Référence vers le professeur
            // Un professeur peut enseigner plusieurs matières dans plusieurs classes
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');

            // Référence vers la matière enseignée par ce professeur
            // ex: Mathématiques
            $table->foreignId('matiere_id')->constrained('matieres')->onDelete('cascade');

            // Référence vers la classe dans laquelle ce professeur enseigne cette matière
            // ex: LOG 1
            $table->foreignId('classe_id')->constrained('classes')->onDelete('cascade');

            // Empêche d'assigner deux fois le même professeur
            // à la même matière dans la même classe
            $table->unique(['user_id', 'matiere_id', 'classe_id']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('professeur_matiere_classe');
    }
};
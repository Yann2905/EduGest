<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('moyennes_matieres', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Référence vers l'étudiant concerné
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');

            // Référence vers la matière concernée
            // ex: Mathématiques, Comptabilité
            $table->foreignId('matiere_id')->constrained('matieres')->onDelete('cascade');

            // Référence vers la classe concernée
            // ex: LOG 1, COM 2
            $table->foreignId('classe_id')->constrained('classes')->onDelete('cascade');

            // Référence vers la période concernée
            // ex: 1er Trimestre, 2ème Semestre
            $table->foreignId('periode_id')->constrained('periodes')->onDelete('cascade');

            // La moyenne calculée par le professeur pour cette matière
            // Calculée ainsi : (devoir1 + devoir2 + ... + examen) / nombre de notes
            // ex: (11 + 15 + 09 + 14) / 4 = 12.25
            $table->decimal('moyenne', 5, 2);

            // Référence vers le professeur qui a calculé cette moyenne
            // Après ce calcul le professeur ne peut plus modifier ses notes
            $table->foreignId('calculee_par')->constrained('users')->onDelete('cascade');

            // Empêche de calculer deux fois la moyenne d'un étudiant
            // pour la même matière dans la même période
            $table->unique(['user_id', 'matiere_id', 'classe_id', 'periode_id']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('moyennes_matieres');
    }
};
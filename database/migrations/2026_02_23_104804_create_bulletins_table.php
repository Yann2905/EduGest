<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bulletins', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Référence vers l'étudiant concerné
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');

            // Référence vers la classe concernée
            $table->foreignId('classe_id')->constrained('classes')->onDelete('cascade');

            // Référence vers la période concernée
            // ex: 1er Trimestre, 2ème Semestre
            $table->foreignId('periode_id')->constrained('periodes')->onDelete('cascade');

            // Moyenne générale de l'étudiant pour cette période
            // Calculée par l'éducateur en tenant compte des coefficients
            // ex: 13.07 / 20
            $table->decimal('moyenne_generale', 5, 2);

            // Rang de l'étudiant dans sa classe pour cette période
            // Calculé automatiquement après le calcul des moyennes générales
            // ex: 1 pour premier, 2 pour deuxième
            $table->integer('rang');

            // Mention obtenue par l'étudiant
            // Calculée automatiquement selon la moyenne générale
            // ex: Passable (10-12), Assez Bien (12-14), Bien (14-16), Très Bien (16-20)
            $table->string('mention')->nullable();

            // Statut du bulletin
            // brouillon = moyenne calculée mais bulletin pas encore validé
            // final     = bulletin validé et disponible pour téléchargement
            $table->enum('statut', ['brouillon', 'final'])->default('brouillon');

            // Empêche de créer deux bulletins pour le même étudiant
            // dans la même période
            $table->unique(['user_id', 'periode_id']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bulletins');
    }
};
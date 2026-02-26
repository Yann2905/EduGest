<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('resultats_examens_details', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers le résultat d'examen concerné
            // ex: résultat de KOUASSI Jean au BTS 2024
            $table->foreignId('resultat_examen_id')->constrained('resultats_examens')->onDelete('cascade');

            // Référence vers la matière concernée
            // ex: Mathématiques, Comptabilité
            $table->foreignId('matiere_id')->constrained('matieres')->onDelete('cascade');

            // La note obtenue par l'étudiant dans cette matière
            // ex: 12.25
            $table->decimal('note', 5, 2);

            // Le coefficient de cette matière dans la filière de l'étudiant
            // ex: 4 pour Maths en BTS Informatique
            $table->integer('coefficient');

            // Les points calculés automatiquement : note x coefficient
            // ex: 12.25 x 4 = 49.00
            $table->decimal('points', 7, 2);

            // Empêche d'ajouter deux fois la même matière
            // pour le même résultat d'examen
            $table->unique(['resultat_examen_id', 'matiere_id']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('resultats_examens_details');
    }
};
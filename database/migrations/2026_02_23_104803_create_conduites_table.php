<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('conduites', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Référence vers l'étudiant concerné
            // C'est la note de comportement de cet étudiant
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');

            // Référence vers la période concernée
            // La conduite est notée par période comme les autres matières
            // ex: 1er Trimestre, 2ème Semestre
            $table->foreignId('periode_id')->constrained('periodes')->onDelete('cascade');

            // La note de conduite de l'étudiant
            // Ajoutée manuellement par l'éducateur
            // Elle sera utilisée dans le calcul de la moyenne générale
            // avec son propre coefficient défini dans filiere_matiere
            $table->decimal('note', 5, 2);

            // Référence vers l'éducateur qui a ajouté cette note de conduite
            $table->foreignId('ajoutee_par')->constrained('users')->onDelete('cascade');

            // Empêche d'ajouter deux fois la note de conduite
            // pour le même étudiant dans la même période
            $table->unique(['user_id', 'periode_id']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('conduites');
    }
};
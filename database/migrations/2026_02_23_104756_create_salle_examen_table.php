<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('salle_examen', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'examen concerné
            // ex: BTS 2024
            $table->foreignId('examen_id')->constrained('examens')->onDelete('cascade');

            // Référence vers la salle disponible pour cet examen
            // ex: Salle A, Salle B
            // Une même salle ne peut pas être ajoutée deux fois au même examen
            $table->foreignId('salle_id')->constrained('salles')->onDelete('cascade');

            // Référence vers la filière assignée à cette salle pour cet examen
            // ex: Salle A assignée à LOG 1
            // Une salle ne peut accueillir qu'une seule filière à la fois
            // pour ne jamais mélanger les étudiants de filières différentes
            $table->foreignId('filiere_id')->constrained('filieres')->onDelete('cascade');

            // Empêche d'assigner deux fois la même salle au même examen
            $table->unique(['examen_id', 'salle_id']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('salle_examen');
    }
};
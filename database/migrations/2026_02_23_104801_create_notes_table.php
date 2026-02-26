<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notes', function (Blueprint $table) {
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

            // La note obtenue par l'étudiant
            // ex: 14.50, 09.00, 18.75
            $table->decimal('note', 5, 2);

            // Type de la note : devoir ou examen
            // devoir = note en classe (interrogation, composition)
            // examen = note de l'examen de fin de période
            // Les deux types sont utilisés pour calculer la moyenne de la matière
            $table->enum('type', ['interrogation','devoir', 'examen blanc', 'compo']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notes');
    }
};
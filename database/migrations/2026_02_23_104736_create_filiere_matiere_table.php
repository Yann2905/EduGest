<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('filiere_matiere', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers la filière concernée
            // ex: BTS Informatique
            $table->foreignId('filiere_id')->constrained('filieres')->onDelete('cascade');

            // Référence vers la matière concernée
            // ex: Mathématiques
            $table->foreignId('matiere_id')->constrained('matieres')->onDelete('cascade');

            // Coefficient de cette matière dans cette filière spécifique
            // Une même matière peut avoir un coefficient différent selon la filière
            // ex: Maths coeff 4 en BTS Informatique mais coeff 2 en BTS Commerce
            $table->integer('coefficient')->default(1);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('filiere_matiere');
    }
};
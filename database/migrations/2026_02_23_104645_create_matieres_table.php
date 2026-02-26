<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('matieres', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            // Chaque matière appartient à une école spécifique
            // Les matières d'une école ne sont pas visibles par les autres écoles
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Nom de la matière ex: Mathématiques, Algorithmique, Comptabilité
            $table->string('nom');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('matieres');
    }
};
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('filieres', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            // Chaque filière appartient à une école spécifique
            // Les filières d'une école ne sont pas visibles par les autres écoles
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Nom de la filière ex: BTS Informatique, BTS Logistique
            $table->string('nom');

            // Description optionnelle de la filière
            $table->text('description')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('filieres');
    }
};
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('examens', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            // Chaque examen appartient à une école spécifique
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Nom de l'examen ex: BTS Informatique 2024, BAC 2024
            $table->string('nom');

            // Type de l'examen ex: BTS, BAC, Concours
            // Ce champ est utilisé pour générer le numéro de table
            // ex: BTS donnera BTS-2024-00001
            $table->string('type');

            // Année de l'examen ex: 2024
            // Utilisée aussi pour générer le numéro de table
            $table->year('annee');

            // Date de début des épreuves
            $table->date('date_debut')->nullable();

            // Date de fin des épreuves
            $table->date('date_fin')->nullable();

            // Statut actuel de l'examen
            // en_attente : examen pas encore commencé
            // en_cours   : examen en train de se dérouler
            // termine    : examen terminé, résultats peuvent être publiés
            $table->enum('statut', ['en_attente', 'en_cours', 'termine'])->default('en_attente');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('examens');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('examen_filiere', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'examen concerné
            $table->foreignId('examen_id')->constrained('examens')->onDelete('cascade');

            // Référence vers la filière concernée par cet examen
            $table->foreignId('filiere_id')->constrained('filieres')->onDelete('cascade');

            // Seuil de points minimum pour être admis dans cette filière
            // ex: 240 points pour BTS Informatique Développeur d'Applications
            // Le système compare automatiquement le total des points de l'étudiant
            // avec ce seuil pour décider si il est admis ou recalé
            // Si total points >= seuil_points alors ADMIS
            // Si total points <  seuil_points alors RECALE
            $table->integer('seuil_points');

            // Empêche d'ajouter deux fois la même filière au même examen
            $table->unique(['examen_id', 'filiere_id']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('examen_filiere');
    }
};




## Ce que ça change dans le processus

##Secrétaire crée l'examen et ajoute les filières
       ## |
       ## Pour chaque filière elle définit le seuil de points
       ## |-— BTS Informatique Dev Apps  : seuil 240 points
       ## |-— BTS Informatique Réseaux   : seuil 220 points
       ## |-— BTS Logistique             : seuil 200 points
##|
##Après la saisie des résultats
       ## |
        ##Le système calcule automatiquement pour chaque étudiant :
        ##|-— Total des points obtenus
        ##|-— Compare avec le seuil de sa filière
       ## |-— Décide automatiquement ADMIS ou RECALE
        ##|-— Calcule le rang par filière
        ##|-— Génère les résultats
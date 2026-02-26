<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('resultats_examens', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Référence vers l'étudiant concerné
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');

            // Référence vers l'examen concerné
            // ex: BTS Informatique 2024
            $table->foreignId('examen_id')->constrained('examens')->onDelete('cascade');

            // Référence vers la filière de l'étudiant
            // ex: BTS Informatique, BTS Logistique
            $table->foreignId('filiere_id')->constrained('filieres')->onDelete('cascade');

            // Numéro de table du candidat
            // Récupéré depuis la table convocations
            // C'est ce numéro que n'importe qui peut utiliser
            // pour rechercher un résultat sans se connecter
            $table->string('numero_table');

            // Photo du candidat affichée sur la page de résultat
            // Récupérée depuis le profil de l'étudiant
            $table->string('photo')->nullable();

            // Moyenne générale obtenue à l'examen
            $table->decimal('moyenne', 5, 2);

            // Mention obtenue selon la moyenne
            // ex: Passable (10-12), Assez Bien (12-14)
            // Bien (14-16), Très Bien (16-20)
            $table->string('mention')->nullable();

            // Décision finale du jury
            // admis  = étudiant a réussi l'examen
            // recale = étudiant n'a pas réussi l'examen
            $table->enum('decision', ['admis', 'recale'])->default('recale');

            // Rang du candidat parmi tous les candidats de sa filière
            $table->integer('rang')->nullable();

            // Observation du jury sur le candidat
            // ex: Félicitations du jury, Encouragements
            $table->text('observation')->nullable();

            // Empêche de créer deux résultats pour le même étudiant
            // au même examen
            $table->unique(['user_id', 'examen_id']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('resultats_examens');
    }
};
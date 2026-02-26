<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bulletins_annuels', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Référence vers l'étudiant concerné
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');

            // Référence vers la classe concernée
            $table->foreignId('classe_id')->constrained('classes')->onDelete('cascade');

            // Année scolaire concernée ex: 2024-2025
            // Permet de distinguer les bulletins annuels d'une année à l'autre
            $table->string('annee_scolaire');

            // Moyenne du 1er trimestre ou 1er semestre
            // Récupérée depuis la table bulletins
            $table->decimal('moyenne_periode_1', 5, 2)->nullable();

            // Moyenne du 2ème trimestre ou 2ème semestre
            // Récupérée depuis la table bulletins
            $table->decimal('moyenne_periode_2', 5, 2)->nullable();

            // Moyenne du 3ème trimestre
            // Nullable car ce champ n'existe pas en système semestriel
            $table->decimal('moyenne_periode_3', 5, 2)->nullable();

            // Moyenne annuelle finale calculée automatiquement
            // Trimestriel : (moy_p1 + moy_p2 + moy_p3) / 3
            // Semestriel  : (moy_p1 + moy_p2) / 2
            $table->decimal('moyenne_annuelle', 5, 2)->nullable();

            // Rang final de l'étudiant dans sa classe sur toute l'année
            $table->integer('rang_annuel')->nullable();

            // Mention finale obtenue sur toute l'année
            // ex: Passable, Assez Bien, Bien, Très Bien
            $table->string('mention_annuelle')->nullable();

            // Décision du conseil de classe
            // ex: Admis, Redoublant, Passage conditionnel
            $table->string('decision')->nullable();

            // Statut du bulletin annuel
            // brouillon = pas encore validé par l'éducateur
            // final     = validé et disponible pour téléchargement
            $table->enum('statut', ['brouillon', 'final'])->default('brouillon');

            // Empêche de créer deux bulletins annuels pour le même étudiant
            // dans la même année scolaire
            $table->unique(['user_id', 'annee_scolaire']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bulletins_annuels');
    }
};

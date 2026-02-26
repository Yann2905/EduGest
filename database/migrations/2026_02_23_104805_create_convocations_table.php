<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('convocations', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école concernée
            $table->foreignId('ecole_id')->constrained('ecoles')->onDelete('cascade');

            // Référence vers l'étudiant candidat à cet examen
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');

            // Référence vers l'examen concerné
            // ex: BTS Informatique 2024
            $table->foreignId('examen_id')->constrained('examens')->onDelete('cascade');

            // Référence vers la salle attribuée à cet étudiant
            // Attribuée automatiquement par le système selon la filière
            $table->foreignId('salle_id')->constrained('salles')->onDelete('cascade');

            // Numéro de table attribué automatiquement à ce candidat
            // Format : BTS-2024-00001
            // Généré automatiquement lors de l'ajout du candidat à l'examen
            // Unique pour éviter deux candidats avec le même numéro
            $table->string('numero_table')->unique();

            // Statut de l'envoi de l'email de convocation
            // en_attente = email pas encore envoyé
            // envoye     = email envoyé avec succès
            // echec      = tentative d'envoi échouée
            $table->enum('statut_email', ['en_attente', 'envoye', 'echec'])->default('en_attente');

            // Date et heure à laquelle l'email de convocation a été envoyé
            // Null si l'email n'a pas encore été envoyé
            $table->timestamp('email_envoye_le')->nullable();

            // Empêche d'inscrire deux fois le même étudiant au même examen
            $table->unique(['user_id', 'examen_id']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('convocations');
    }
};
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            // Identifiant auto-incrementé
            $table->id();

            // Référence vers l'école de l'utilisateur
            // Le super admin n'appartient à aucune école donc nullable
            $table->foreignId('ecole_id')->nullable()->constrained('ecoles')->onDelete('cascade');

            // Référence vers la classe de l'étudiant
            // Nullable car seuls les étudiants appartiennent à une classe
            $table->foreignId('classe_id')->nullable()->constrained('classes')->onDelete('set null');

            // Nom de famille de l'utilisateur
            $table->string('nom');

            // Prénom de l'utilisateur
            $table->string('prenom');

            // Matricule donné par l'état après le BAC
            // Saisi manuellement par la secrétaire
            // Unique pour éviter les doublons
            $table->string('matricule')->unique()->nullable();

            // Email de l'utilisateur
            // Utilisé pour envoyer les identifiants et les convocations
            $table->string('email')->unique();

            // Mot de passe hashé
            // Par défaut c'est la date de naissance ex: 15012005
            $table->string('password');

            // Photo de profil de l'utilisateur
            // Ajoutée par l'étudiant lui même à la première connexion
            $table->string('photo')->nullable();

            // Rôle de l'utilisateur dans le système
            $table->enum('role', [
                'super_admin',
                'directeur',
                'educateur',
                'secretaire',
                'professeur',
                'etudiant'
            ])->default('etudiant');

            // Date de naissance de l'utilisateur
            // Sert de mot de passe par défaut pour les étudiants
            $table->date('date_naissance')->nullable();

            // Indique si c'est la première connexion de l'utilisateur
            // true  = l'utilisateur ne s'est jamais connecté
            // false = l'utilisateur a déjà changé son mot de passe
            $table->boolean('premiere_connexion')->default(true);

            // Champ utilisé par le soft delete de Laravel
            // Au lieu de supprimer vraiment l'étudiant on met une date ici
            // Le compte devient inactif mais ses données restent dans le système
            $table->softDeletes();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
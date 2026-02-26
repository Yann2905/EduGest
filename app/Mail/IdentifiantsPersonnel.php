<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class IdentifiantsPersonnel extends Mailable
{
    use Queueable, SerializesModels;

    // L'utilisateur concerné et son mot de passe par défaut
    public User $utilisateur;
    public string $motDePasse;

    // Le constructeur reçoit l'utilisateur et son mot de passe
    // passés depuis le UserController lors de la création du compte
    public function __construct(User $utilisateur, string $motDePasse)
    {
        $this->utilisateur = $utilisateur;
        $this->motDePasse  = $motDePasse;
    }

    // Définit l'objet de l'email selon le rôle de l'utilisateur
    public function envelope(): Envelope
    {
        // Traduit le rôle en français pour l'objet de l'email
        $roles = [
            'directeur'  => 'Directeur',
            'educateur'  => 'Educateur',
            'secretaire' => 'Secretaire',
            'professeur' => 'Professeur',
        ];

        $roleTraduire = $roles[$this->utilisateur->role] ?? 'Personnel';

        return new Envelope(
            subject: 'Vos identifiants de connexion EduGest — ' . $roleTraduire,
        );
    }

    // Définit le contenu de l'email
    public function content(): Content
    {
        return new Content(
            view: 'emails.identifiants_personnel',
        );
    }
}
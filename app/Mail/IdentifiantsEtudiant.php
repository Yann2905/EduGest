<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class IdentifiantsEtudiant extends Mailable
{
    use Queueable, SerializesModels;

    // L'étudiant concerné et son mot de passe par défaut
    // Ces données seront utilisées dans le template de l'email
    public User $etudiant;
    public string $motDePasse;

    // Le constructeur reçoit l'étudiant et son mot de passe par défaut
    // Ces données sont passées depuis le UserController lors de la création du compte
    public function __construct(User $etudiant, string $motDePasse)
    {
        $this->etudiant  = $etudiant;
        $this->motDePasse = $motDePasse;
    }

    // Définit l'objet de l'email
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Vos identifiants de connexion - EduGest',
        );
    }

    // Définit le contenu de l'email
    // On utilise le template blade resources/views/emails/identifiants_etudiant.blade.php
    public function content(): Content
    {
        return new Content(
            view: 'emails.identifiants_etudiant',
        );
    }
}
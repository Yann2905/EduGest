<?php

namespace App\Mail;

use App\Models\Convocation;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ConvocationExamen extends Mailable
{
    use Queueable, SerializesModels;

    // La convocation concernée
    // Elle contient toutes les informations dont on a besoin
    // l'étudiant, l'examen, la salle et le numéro de table
    public Convocation $convocation;

    // Le constructeur reçoit la convocation
    // passée depuis le ConvocationController lors de l'envoi des emails
    public function __construct(Convocation $convocation)
    {
        $this->convocation = $convocation;
    }

    // Définit l'objet de l'email
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Convocation - ' . $this->convocation->examen->nom,
        );
    }

    // Définit le contenu de l'email
    // On utilise le template blade resources/views/emails/convocation_examen.blade.php
    public function content(): Content
    {
        return new Content(
            view: 'emails.convocation_examen',
        );
    }
}
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Convocation extends Model
{
    use HasFactory;

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'user_id',
        'examen_id',
        'salle_id',
        'numero_table',
        'statut_email',
        'email_envoye_le',
    ];

    // Les champs qui doivent être convertis en types PHP
    protected $casts = [
        // La date d'envoi de l'email sera automatiquement convertie en objet Carbon
        'email_envoye_le' => 'datetime',
    ];

    // Une convocation appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Une convocation appartient à un étudiant candidat
    public function etudiant()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // Une convocation appartient à un examen
    // ex: BTS Informatique 2024
    public function examen()
    {
        return $this->belongsTo(Examen::class);
    }

    // Une convocation appartient à une salle
    // c'est la salle attribuée automatiquement à ce candidat
    public function salle()
    {
        return $this->belongsTo(Salle::class);
    }

    // Scope pour filtrer les convocations dont l'email n'a pas encore été envoyé
    // Utilisation : Convocation::emailEnAttente()->get()
    public function scopeEmailEnAttente($query)
    {
        return $query->where('statut_email', 'en_attente');
    }

    // Scope pour filtrer les convocations dont l'email a été envoyé avec succès
    // Utilisation : Convocation::emailEnvoye()->get()
    public function scopeEmailEnvoye($query)
    {
        return $query->where('statut_email', 'envoye');
    }

    // Scope pour filtrer les convocations dont l'envoi d'email a échoué
    // Utilisation : Convocation::emailEchec()->get()
    public function scopeEmailEchec($query)
    {
        return $query->where('statut_email', 'echec');
    }
}
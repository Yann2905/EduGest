<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Classe extends Model
{
    use HasFactory;

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'filiere_id',
        'nom',
        'niveau',
        'annee_scolaire',
    ];

    // Une classe appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Une classe appartient à une filière
    // ex: LOG 1 appartient à BTS Logistique
    public function filiere()
    {
        return $this->belongsTo(Filiere::class);
    }

    // Une classe a plusieurs étudiants
    public function etudiants()
    {
        return $this->hasMany(User::class);
    }

    // Une classe a plusieurs notes
    public function notes()
    {
        return $this->hasMany(Note::class);
    }

    // Une classe a plusieurs moyennes de matières
    public function moyennesMatieres()
    {
        return $this->hasMany(MoyenneMatiere::class);
    }

    // Une classe a plusieurs bulletins
    public function bulletins()
    {
        return $this->hasMany(Bulletin::class);
    }

    // Une classe a plusieurs bulletins annuels
    public function bulletinsAnnuels()
    {
        return $this->hasMany(BulletinAnnuel::class);
    }

    // Une classe a plusieurs assignations professeur matière
    public function professeurMatieres()
    {
        return $this->hasMany(ProfesseurMatiereClasse::class);
    }
}
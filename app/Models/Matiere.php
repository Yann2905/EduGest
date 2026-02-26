<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Matiere extends Model
{
    use HasFactory;

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'nom',
    ];

    // Une matière appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Une matière appartient à plusieurs filières via la table filiere_matiere
    // withPivot permet de récupérer aussi le coefficient de chaque filière
    // ex: Maths coeff 4 en BTS Informatique mais coeff 2 en BTS Commerce
    public function filieres()
    {
        return $this->belongsToMany(Filiere::class, 'filiere_matiere')
                    ->withPivot('coefficient')
                    ->withTimestamps();
    }

    // Une matière a plusieurs notes
    public function notes()
    {
        return $this->hasMany(Note::class);
    }

    // Une matière a plusieurs moyennes calculées par les professeurs
    public function moyennesMatieres()
    {
        return $this->hasMany(MoyenneMatiere::class);
    }

    // Une matière est enseignée par plusieurs professeurs
    // dans plusieurs classes via la table professeur_matiere_classe
    public function professeurs()
    {
        return $this->hasMany(ProfesseurMatiereClasse::class);
    }
}
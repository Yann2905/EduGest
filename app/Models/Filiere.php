<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Filiere extends Model
{
    use HasFactory;

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'nom',
        'description',
    ];

    // Une filière appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Une filière a plusieurs classes
    // ex: BTS Informatique a LOG1, LOG2, COM1, COM2
    public function classes()
    {
        return $this->hasMany(Classe::class);
    }

    // Une filière a plusieurs matières via la table filiere_matiere
    // withPivot permet de récupérer aussi le coefficient de chaque matière
    public function matieres()
    {
        return $this->belongsToMany(Matiere::class, 'filiere_matiere')
                    ->withPivot('coefficient')
                    ->withTimestamps();
    }

    // Une filière est concernée par plusieurs examens via la table examen_filiere
    // withPivot permet de récupérer aussi le seuil de points de chaque examen
    public function examens()
    {
        return $this->belongsToMany(Examen::class, 'examen_filiere')
                    ->withPivot('seuil_points')
                    ->withTimestamps();
    }

    // Une filière a plusieurs résultats d'examens
    public function resultatsExamens()
    {
        return $this->hasMany(ResultatExamen::class);
    }
}
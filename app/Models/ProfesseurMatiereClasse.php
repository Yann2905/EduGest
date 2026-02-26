<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ProfesseurMatiereClasse extends Model
{
    use HasFactory;

    // Le nom de la table dans la base de données
    protected $table = 'professeur_matiere_classe';

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'user_id',
        'matiere_id',
        'classe_id',
    ];

    // Cette table appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Cette assignation appartient à un professeur
    // Un professeur peut enseigner plusieurs matières dans plusieurs classes
    public function professeur()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // Cette assignation concerne une matière
    // ex: Mathématiques
    public function matiere()
    {
        return $this->belongsTo(Matiere::class);
    }

    // Cette assignation concerne une classe
    // ex: LOG 1, COM 2
    public function classe()
    {
        return $this->belongsTo(Classe::class);
    }
}
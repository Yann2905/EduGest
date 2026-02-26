<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class MoyenneMatiere extends Model
{
    use HasFactory;

    // Le nom de la table dans la base de données
    // Laravel cherche par défaut "moyenne_matieres" mais notre table
    // s'appelle "moyennes_matieres" donc on doit le préciser
    protected $table = 'moyennes_matieres';

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'user_id',
        'matiere_id',
        'classe_id',
        'periode_id',
        'moyenne',
        'calculee_par',
    ];

    // Les champs qui doivent être convertis en types PHP
    protected $casts = [
        // La moyenne sera automatiquement convertie en nombre décimal
        'moyenne' => 'decimal:2',
    ];

    // Une moyenne appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Une moyenne appartient à un étudiant
    public function etudiant()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // Une moyenne appartient à une matière
    // ex: cette moyenne est en Mathématiques
    public function matiere()
    {
        return $this->belongsTo(Matiere::class);
    }

    // Une moyenne appartient à une classe
    public function classe()
    {
        return $this->belongsTo(Classe::class);
    }

    // Une moyenne appartient à une période
    // ex: cette moyenne est du 1er Trimestre
    public function periode()
    {
        return $this->belongsTo(Periode::class);
    }

    // Une moyenne a été calculée par un professeur
    // On utilise 'calculee_par' comme clé étrangère
    public function professeur()
    {
        return $this->belongsTo(User::class, 'calculee_par');
    }
}
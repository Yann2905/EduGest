<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Bulletin extends Model
{
    use HasFactory;

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'user_id',
        'classe_id',
        'periode_id',
        'moyenne_generale',
        'rang',
        'mention',
        'statut',
    ];

    // Les champs qui doivent être convertis en types PHP
    protected $casts = [
        // La moyenne générale sera automatiquement convertie en nombre décimal
        'moyenne_generale' => 'decimal:2',
    ];

    // Un bulletin appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Un bulletin appartient à un étudiant
    public function etudiant()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // Un bulletin appartient à une classe
    public function classe()
    {
        return $this->belongsTo(Classe::class);
    }

    // Un bulletin appartient à une période
    // ex: ce bulletin est du 1er Trimestre
    public function periode()
    {
        return $this->belongsTo(Periode::class);
    }

    // Méthode pour calculer automatiquement la mention
    // selon la moyenne générale de l'étudiant
    // Appelée automatiquement avant de sauvegarder le bulletin
    public static function calculerMention($moyenne)
    {
        if ($moyenne >= 16) {
            return 'Très Bien';
        } elseif ($moyenne >= 14) {
            return 'Bien';
        } elseif ($moyenne >= 12) {
            return 'Assez Bien';
        } elseif ($moyenne >= 10) {
            return 'Passable';
        } else {
            return 'Insuffisant';
        }
    }
}
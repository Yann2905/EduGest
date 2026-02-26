<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ResultatExamen extends Model
{
    use HasFactory;

    // Le nom de la table dans la base de données
    protected $table = 'resultats_examens';

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'user_id',
        'examen_id',
        'filiere_id',
        'numero_table',
        'photo',
        'moyenne',
        'mention',
        'decision',
        'rang',
        'observation',
    ];

    // Les champs qui doivent être convertis en types PHP
    protected $casts = [
        // La moyenne sera automatiquement convertie en nombre décimal
        'moyenne' => 'decimal:2',
    ];

    // Un résultat appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Un résultat appartient à un étudiant
    public function etudiant()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // Un résultat appartient à un examen
    // ex: BTS Informatique 2024
    public function examen()
    {
        return $this->belongsTo(Examen::class);
    }

    // Un résultat appartient à une filière
    // ex: BTS Informatique Développeur d'Applications
    public function filiere()
    {
        return $this->belongsTo(Filiere::class);
    }

    // Un résultat a plusieurs détails de notes par matière
    // C'est ici qu'on récupère le tableau complet :
    // Matière | Note | Coeff | Points
    public function details()
    {
        return $this->hasMany(ResultatExamenDetail::class);
    }

    // Méthode pour calculer le total des points de toutes les matières
    // ex: 49 + 42 + 23 + 39 + 17 = 170 points
    public function calculerTotalPoints()
    {
        return $this->details->sum('points');
    }

    // Méthode pour calculer le total des coefficients de toutes les matières
    // ex: 4 + 3 + 2 + 3 + 1 = 13
    public function calculerTotalCoefficients()
    {
        return $this->details->sum('coefficient');
    }

    // Méthode pour calculer automatiquement la décision
    // en comparant le total des points avec le seuil de la filière
    // Si total points >= seuil alors ADMIS sinon RECALE
    public static function calculerDecision($totalPoints, $seuilPoints)
    {
        if ($totalPoints >= $seuilPoints) {
            return 'admis';
        }

        return 'recale';
    }

    // Méthode pour calculer automatiquement la mention
    // selon la moyenne obtenue à l'examen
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

    // Scope pour filtrer uniquement les étudiants admis
    // Utilisation : ResultatExamen::admis()->get()
    public function scopeAdmis($query)
    {
        return $query->where('decision', 'admis');
    }

    // Scope pour filtrer uniquement les étudiants recalés
    // Utilisation : ResultatExamen::recales()->get()
    public function scopeRecales($query)
    {
        return $query->where('decision', 'recale');
    }
    
}
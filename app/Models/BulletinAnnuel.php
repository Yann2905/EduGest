<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class BulletinAnnuel extends Model
{
    use HasFactory;

    // Le nom de la table dans la base de données
    protected $table = 'bulletins_annuels';

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'user_id',
        'classe_id',
        'annee_scolaire',
        'moyenne_periode_1',
        'moyenne_periode_2',
        'moyenne_periode_3',
        'moyenne_annuelle',
        'rang_annuel',
        'mention_annuelle',
        'decision',
        'statut',
    ];

    // Les champs qui doivent être convertis en types PHP
    protected $casts = [
        // Toutes les moyennes seront automatiquement converties en nombres décimaux
        'moyenne_periode_1' => 'decimal:2',
        'moyenne_periode_2' => 'decimal:2',
        'moyenne_periode_3' => 'decimal:2',
        'moyenne_annuelle'  => 'decimal:2',
    ];

    // Un bulletin annuel appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Un bulletin annuel appartient à un étudiant
    public function etudiant()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // Un bulletin annuel appartient à une classe
    public function classe()
    {
        return $this->belongsTo(Classe::class);
    }

    // Méthode pour calculer automatiquement la moyenne annuelle
    // selon le système de notation de l'école : trimestriel ou semestriel
    public function calculerMoyenneAnnuelle($systeme)
    {
        if ($systeme === 'trimestre') {
            // Système trimestriel : moyenne des 3 trimestres
            // On vérifie que les 3 moyennes sont bien disponibles
            if ($this->moyenne_periode_1 && $this->moyenne_periode_2 && $this->moyenne_periode_3) {
                return round(
                    ($this->moyenne_periode_1 + $this->moyenne_periode_2 + $this->moyenne_periode_3) / 3,
                    2
                );
            }
        } else {
            // Système semestriel : moyenne des 2 semestres
            // On vérifie que les 2 moyennes sont bien disponibles
            if ($this->moyenne_periode_1 && $this->moyenne_periode_2) {
                return round(
                    ($this->moyenne_periode_1 + $this->moyenne_periode_2) / 2,
                    2
                );
            }
        }

        // Retourne null si toutes les moyennes ne sont pas encore disponibles
        return null;
    }

    // Méthode pour calculer automatiquement la mention annuelle
    // selon la moyenne annuelle de l'étudiant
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
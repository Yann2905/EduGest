<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Examen extends Model
{
    use HasFactory;

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'nom',
        'type',
        'annee',
        'date_debut',
        'date_fin',
        'statut',
    ];

    // Les champs qui doivent être convertis en types PHP
    protected $casts = [
        // Les dates seront automatiquement converties en objets Carbon
        'date_debut' => 'date',
        'date_fin'   => 'date',
    ];

    // Un examen appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Un examen concerne plusieurs filières via la table examen_filiere
    // withPivot permet de récupérer le seuil de points par filière
    // ex: BTS Informatique seuil 240 points, BTS Logistique seuil 200 points
    public function filieres()
    {
        return $this->belongsToMany(Filiere::class, 'examen_filiere')
                    ->withPivot('seuil_points')
                    ->withTimestamps();
    }

    // Un examen utilise plusieurs salles via la table salle_examen
    // withPivot permet de récupérer la filière assignée à chaque salle
    public function salles()
    {
        return $this->belongsToMany(Salle::class, 'salle_examen')
                    ->withPivot('filiere_id')
                    ->withTimestamps();
    }

    // Un examen a plusieurs convocations
    // c'est à dire plusieurs candidats inscrits à cet examen
    public function convocations()
    {
        return $this->hasMany(Convocation::class);
    }

    // Un examen a plusieurs résultats
    public function resultats()
    {
        return $this->hasMany(ResultatExamen::class);
    }

    // Méthode pour générer automatiquement le prochain numéro de table
    // Format : BTS-2024-00001
    // Le numéro s'incrémente automatiquement pour chaque nouveau candidat
    public function genererNumeroTable()
    {
        // Récupère le dernier numéro de table attribué pour cet examen
        $derniere = $this->convocations()->latest()->first();

        if ($derniere) {
            // Extrait le numéro séquentiel du dernier numéro de table
            // ex: BTS-2024-00045 donne 45
            $dernierNumero = intval(substr($derniere->numero_table, -5));

            // Incrémente de 1 et formate sur 5 chiffres
            $nouveauNumero = str_pad($dernierNumero + 1, 5, '0', STR_PAD_LEFT);
        } else {
            // Aucun candidat encore inscrit donc on commence à 00001
            $nouveauNumero = '00001';
        }

        // Retourne le numéro formaté ex: BTS202400046
        return strtoupper($this->type) . $this->annee . $nouveauNumero;
    }
}
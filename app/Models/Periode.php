<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Periode extends Model
{
    use HasFactory;

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'nom',
        'numero',
        'type',
        'date_debut',
        'date_fin',
        'annee_scolaire',
        'actif',
    ];

    // Les champs qui doivent être convertis en types PHP
    protected $casts = [
        // Les dates seront automatiquement converties en objets Carbon
        'date_debut' => 'date',
        'date_fin'   => 'date',
        // actif sera automatiquement converti en true ou false
        'actif'      => 'boolean',
    ];

    // Une période appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Une période a plusieurs notes
    public function notes()
    {
        return $this->hasMany(Note::class);
    }

    // Une période a plusieurs moyennes de matières
    public function moyennesMatieres()
    {
        return $this->hasMany(MoyenneMatiere::class);
    }

    // Une période a plusieurs conduites
    public function conduites()
    {
        return $this->hasMany(Conduite::class);
    }

    // Une période a plusieurs bulletins
    public function bulletins()
    {
        return $this->hasMany(Bulletin::class);
    }
}
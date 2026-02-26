<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Ecole extends Model
{
    use HasFactory;

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'nom',
        'code',
        'email',
        'telephone',
        'adresse',
        'logo',
        'systeme',
        'actif',
    ];

    // Les champs qui doivent être convertis en types PHP
    protected $casts = [
        // actif sera automatiquement converti en true ou false
        'actif' => 'boolean',
    ];

    // Une école a plusieurs utilisateurs (directeur, professeurs, étudiants...)
    public function users()
    {
        return $this->hasMany(User::class);
    }

    // Une école a plusieurs filières
    public function filieres()
    {
        return $this->hasMany(Filiere::class);
    }

    // Une école a plusieurs classes
    public function classes()
    {
        return $this->hasMany(Classe::class);
    }

    // Une école a plusieurs matières
    public function matieres()
    {
        return $this->hasMany(Matiere::class);
    }

    // Une école a plusieurs périodes
    public function periodes()
    {
        return $this->hasMany(Periode::class);
    }

    // Une école a plusieurs salles
    public function salles()
    {
        return $this->hasMany(Salle::class);
    }

    // Une école a plusieurs examens
    public function examens()
    {
        return $this->hasMany(Examen::class);
    }
}
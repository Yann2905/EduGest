<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Salle extends Model
{
    use HasFactory;

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'nom',
        'capacite',
        'localisation',
    ];

    // Une salle appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Une salle est utilisée dans plusieurs examens
    // via la table salle_examen
    // withPivot permet de récupérer aussi la filière assignée à cette salle
    public function examens()
    {
        return $this->belongsToMany(Examen::class, 'salle_examen')
                    ->withPivot('filiere_id')
                    ->withTimestamps();
    }

    // Une salle a plusieurs convocations
    // c'est à dire plusieurs candidats assignés à cette salle
    public function convocations()
    {
        return $this->hasMany(Convocation::class);
    }
}
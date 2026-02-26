<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ResultatExamenDetail extends Model
{
    use HasFactory;

    // Le nom de la table dans la base de données
    protected $table = 'resultats_examens_details';

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'resultat_examen_id',
        'matiere_id',
        'note',
        'coefficient',
        'points',
    ];

    // Les champs qui doivent être convertis en types PHP
    protected $casts = [
        'note'        => 'decimal:2',
        'points'      => 'decimal:2',
    ];

    // Un détail appartient à un résultat d'examen
    public function resultatExamen()
    {
        return $this->belongsTo(ResultatExamen::class);
    }

    // Un détail appartient à une matière
    public function matiere()
    {
        return $this->belongsTo(Matiere::class);
    }
}
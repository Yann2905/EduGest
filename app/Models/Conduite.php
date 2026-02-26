<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Conduite extends Model
{
    use HasFactory;

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'user_id',
        'periode_id',
        'note',
        'ajoutee_par',
    ];

    // Les champs qui doivent être convertis en types PHP
    protected $casts = [
        // La note de conduite sera automatiquement convertie en nombre décimal
        'note' => 'decimal:2',
    ];

    // Une conduite appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Une conduite appartient à un étudiant
    // C'est la note de comportement de cet étudiant
    public function etudiant()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // Une conduite appartient à une période
    // ex: cette note de conduite est du 1er Trimestre
    public function periode()
    {
        return $this->belongsTo(Periode::class);
    }

    // Une conduite a été ajoutée par un éducateur
    // On utilise 'ajoutee_par' comme clé étrangère
    public function educateur()
    {
        return $this->belongsTo(User::class, 'ajoutee_par');
    }
}
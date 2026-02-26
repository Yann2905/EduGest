<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Note extends Model
{
    use HasFactory;

    // Les champs qui peuvent être remplis automatiquement
    protected $fillable = [
        'ecole_id',
        'user_id',
        'matiere_id',
        'classe_id',
        'periode_id',
        'note',
        'type',
    ];

    // Les champs qui doivent être convertis en types PHP
    protected $casts = [
        // La note sera automatiquement convertie en nombre décimal
        'note' => 'decimal:2',
    ];

    // Une note appartient à une école
    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    // Une note appartient à un étudiant
    public function etudiant()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // Une note appartient à une matière
    // ex: cette note est en Mathématiques
    public function matiere()
    {
        return $this->belongsTo(Matiere::class);
    }

    // Une note appartient à une classe
    // ex: cette note concerne la classe LOG 1
    public function classe()
    {
        return $this->belongsTo(Classe::class);
    }

    // Une note appartient à une période
    // ex: cette note est du 1er Trimestre
    public function periode()
    {
        return $this->belongsTo(Periode::class);
    }

     // Scope pour filtrer uniquement les notes de type interrogation
    // Utilisation : Note::interrogations()->get()
    public function scopeInterrogations($query)
    {
        return $query->where('type', 'interrogation');
    }

    // Scope pour filtrer uniquement les notes de type devoir
    // Utilisation : Note::devoirs()->get()
    public function scopeDevoirs($query)
    {
        return $query->where('type', 'devoir');
    }

    // Scope pour filtrer uniquement les notes de type examen
    // Utilisation : Note::examens()->get()
    public function scopeExamens($query)
    {
        return $query->where('type', 'examen');
    }
     // Scope pour filtrer uniquement les notes de type compo
    // Utilisation : Note::compos()->get()
    public function scopeCompos($query)
    {
        return $query->where('type', 'compo');
    }
}
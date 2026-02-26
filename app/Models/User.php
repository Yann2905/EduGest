<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\SoftDeletes;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasFactory, Notifiable, SoftDeletes, HasApiTokens;

    protected $fillable = [
        'ecole_id',
        'classe_id',
        'nom',
        'prenom',
        'matricule',
        'email',
        'password',
        'photo',
        'role',
        'date_naissance',
        'premiere_connexion',
        'type_etudiant',
        'est_professeur',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'date_naissance'     => 'date',
        'premiere_connexion' => 'boolean',
        'password'           => 'hashed',
        'est_professeur'     => 'boolean',
        'type_etudiant'      => 'string',
    ];

    /*
    |--------------------------------------------------------------------------
    | RELATIONS
    |--------------------------------------------------------------------------
    */

    public function ecole()
    {
        return $this->belongsTo(Ecole::class);
    }

    public function classe()
    {
        return $this->belongsTo(Classe::class);
    }

    public function notes()
    {
        return $this->hasMany(Note::class);
    }

    public function moyennesMatieres()
    {
        return $this->hasMany(MoyenneMatiere::class);
    }

    public function conduites()
    {
        return $this->hasMany(Conduite::class);
    }

    public function bulletins()
    {
        return $this->hasMany(Bulletin::class);
    }

    public function bulletinsAnnuels()
    {
        return $this->hasMany(BulletinAnnuel::class);
    }

    public function convocations()
    {
        return $this->hasMany(Convocation::class);
    }

    public function resultatsExamens()
    {
        return $this->hasMany(ResultatExamen::class);
    }

    public function professeurMatiereClasses()
    {
        return $this->hasMany(ProfesseurMatiereClasse::class);
    }

    /*
    |--------------------------------------------------------------------------
    | METHODES DE VERIFICATION DE ROLE
    |--------------------------------------------------------------------------
    */

    public function isSuperAdmin(): bool
    {
        return $this->role === 'super_admin';
    }

    public function isDirecteur(): bool
    {
        return $this->role === 'directeur';
    }

    public function isEducateur(): bool
    {
        return $this->role === 'educateur';
    }

    public function isSecretaire(): bool
    {
        return $this->role === 'secretaire';
    }

    public function isProfesseur(): bool
    {
        return $this->role === 'professeur';
    }

    public function isEtudiant(): bool
    {
        return $this->role === 'etudiant';
    }

    // Peut enseigner = professeur OU n'importe quel rôle avec est_professeur = true
    public function peutEnseigner(): bool
    {
        return $this->role === 'professeur' || $this->est_professeur === true;
    }

    // Directeur qui est aussi professeur
    public function isDirecteurProfesseur(): bool
    {
        return $this->role === 'directeur' && $this->est_professeur === true;
    }
}
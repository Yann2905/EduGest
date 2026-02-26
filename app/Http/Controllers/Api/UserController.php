<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\ProfesseurMatiereClasse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use App\Mail\IdentifiantsEtudiant;
use App\Mail\IdentifiantsPersonnel;

class UserController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | Méthode interne — Gestion email destinataire
    |--------------------------------------------------------------------------
    */

    private function getDestinataire(string $emailReel): string
    {
        if (app()->environment('local')) {
            return env('MAIL_TEST_ADDRESS', $emailReel);
        }
        return $emailReel;
    }

    /*
    |--------------------------------------------------------------------------
    | ETUDIANTS
    |--------------------------------------------------------------------------
    */

    // Lister tous les étudiants de l'école
    // Route : GET /api/etudiants
    public function index(Request $request)
    {
        $query = User::where('ecole_id', $request->user()->ecole_id)
                     ->where('role', 'etudiant')
                     ->with(['classe.filiere']);

        if ($request->type_etudiant) {
            $query->where('type_etudiant', $request->type_etudiant);
        }

        if ($request->classe_id) {
            $query->where('classe_id', $request->classe_id);
        }

        return response()->json([
            'etudiants' => $query->get()
        ]);
    }

    // Créer un étudiant
    // Route : POST /api/etudiants
    public function store(Request $request)
    {
        $request->validate([
            'nom'            => 'required|string|max:255',
            'prenom'         => 'required|string|max:255',
            'date_naissance' => 'required|date',
            'email'          => 'required|email|unique:users,email',
            'matricule'      => 'required|string|unique:users,matricule',
            'classe_id'      => 'required|exists:classes,id',
            'type_etudiant'  => 'required|in:affecte,non_affecte',
        ]);

        $motDePasseDefaut = date('dmY', strtotime($request->date_naissance));

        $etudiant = User::create([
            'ecole_id'           => $request->user()->ecole_id,
            'classe_id'          => $request->classe_id,
            'nom'                => $request->nom,
            'prenom'             => $request->prenom,
            'date_naissance'     => $request->date_naissance,
            'email'              => $request->email,
            'matricule'          => $request->matricule,
            'type_etudiant'      => $request->type_etudiant,
            'password'           => Hash::make($motDePasseDefaut),
            'role'               => 'etudiant',
            'premiere_connexion' => true,
        ]);

        try {
            Mail::to($this->getDestinataire($etudiant->email))
                ->send(new IdentifiantsEtudiant($etudiant, $motDePasseDefaut));
        } catch (\Exception $e) {
            Log::error('Email étudiant : ' . $e->getMessage());
        }

        return response()->json([
            'message'  => 'Compte étudiant créé',
            'etudiant' => $etudiant->load('classe.filiere'),
        ], 201);
    }

    // Voir un étudiant
    // Route : GET /api/etudiants/{id}
    public function show(Request $request, User $etudiant)
    {
        if ($etudiant->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        return response()->json([
            'etudiant' => $etudiant->load('classe.filiere')
        ]);
    }

    // Modifier un étudiant
    // Route : PUT /api/etudiants/{id}
    public function update(Request $request, User $etudiant)
    {
        if ($etudiant->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $request->validate([
            'nom'           => 'sometimes|string|max:255',
            'prenom'        => 'sometimes|string|max:255',
            'email'         => 'sometimes|email|unique:users,email,' . $etudiant->id,
            'matricule'     => 'sometimes|string|unique:users,matricule,' . $etudiant->id,
            'classe_id'     => 'sometimes|exists:classes,id',
            'type_etudiant' => 'sometimes|in:affecte,non_affecte',
        ]);

        $etudiant->update($request->only([
            'nom', 'prenom', 'email',
            'matricule', 'classe_id', 'type_etudiant'
        ]));

        return response()->json([
            'message'  => 'Etudiant modifié',
            'etudiant' => $etudiant->load('classe.filiere')
        ]);
    }

    // Supprimer un étudiant
    // Route : DELETE /api/etudiants/{id}
    public function destroy(Request $request, User $etudiant)
    {
        if ($etudiant->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $etudiant->delete();

        return response()->json(['message' => 'Etudiant supprimé']);
    }

    /*
    |--------------------------------------------------------------------------
    | PERSONNEL — CREATION
    |--------------------------------------------------------------------------
    */

    // Créer un membre du personnel
    // Route : POST /api/personnel
    public function creerPersonnel(Request $request)
    {
        $request->validate([
            'nom'            => 'required|string|max:255',
            'prenom'         => 'required|string|max:255',
            'email'          => 'required|email|unique:users,email',
            'role'           => 'required|in:educateur,secretaire,professeur',
            'est_professeur' => 'nullable|boolean',
            'matieres'       => 'nullable|array',
        ]);

        $motDePasse = 'EduGest@2024!';

        $personnel = User::create([
            'ecole_id'           => $request->user()->ecole_id,
            'nom'                => $request->nom,
            'prenom'             => $request->prenom,
            'email'              => $request->email,
            'password'           => Hash::make($motDePasse),
            'role'               => $request->role,
            'est_professeur'     => $request->est_professeur ?? false,
            'premiere_connexion' => true,
        ]);

        // Assignation initiale matières/classes pour les professeurs
        if ($request->role === 'professeur' && $request->matieres) {
            foreach ($request->matieres as $assignation) {
                ProfesseurMatiereClasse::create([
                    'ecole_id'   => $request->user()->ecole_id,
                    'user_id'    => $personnel->id,
                    'matiere_id' => $assignation['matiere_id'],
                    'classe_id'  => $assignation['classe_id'],
                ]);
            }
        }

        try {
            Mail::to($this->getDestinataire($personnel->email))
                ->send(new IdentifiantsPersonnel($personnel, $motDePasse));
        } catch (\Exception $e) {
            Log::error('Email personnel : ' . $e->getMessage());
        }

        return response()->json([
            'message'   => 'Personnel créé',
            'personnel' => $personnel
        ], 201);
    }

    /*
    |--------------------------------------------------------------------------
    | PERSONNEL — LISTE / MODIFICATION / SUPPRESSION
    |--------------------------------------------------------------------------
    */

    // Lister tout le personnel
    // Route : GET /api/personnel
    public function listePersonnel(Request $request)
    {
        $personnel = User::where('ecole_id', $request->user()->ecole_id)
                         ->whereIn('role', ['educateur', 'secretaire', 'professeur', 'directeur'])
                         ->get();

        return response()->json([
            'personnel' => $personnel
        ]);
    }

    // Modifier un membre du personnel
    // Route : PUT /api/personnel/{user}
    public function modifierPersonnel(Request $request, User $user)
    {
        if ($user->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $request->validate([
            'nom'            => 'sometimes|string|max:255',
            'prenom'         => 'sometimes|string|max:255',
            'email'          => 'sometimes|email|unique:users,email,' . $user->id,
            'est_professeur' => 'nullable|boolean',
        ]);

        $user->update($request->only([
            'nom', 'prenom', 'email', 'est_professeur'
        ]));

        return response()->json([
            'message'   => 'Personnel modifié',
            'personnel' => $user,
        ]);
    }

    // Supprimer un membre du personnel
    // Route : DELETE /api/personnel/{user}
    public function supprimerPersonnel(Request $request, User $user)
    {
        if ($user->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        if ($user->role === 'directeur') {
            return response()->json([
                'message' => 'Impossible de supprimer un directeur'
            ], 403);
        }

        $user->delete();

        return response()->json(['message' => 'Personnel supprimé']);
    }

    /*
    |--------------------------------------------------------------------------
    | PROFESSEUR — VOIR SES CLASSES
    |--------------------------------------------------------------------------
    */

    // Voir les classes du professeur connecté
    // Route : GET /api/mes-classes
    public function mesClasses(Request $request)
    {
        $assignations = ProfesseurMatiereClasse::where('user_id', $request->user()->id)
            ->with(['classe.filiere', 'classe.etudiants', 'matiere'])
            ->get();
    
        $classes = $assignations->groupBy('classe_id')->map(function ($items) {
            $classe = $items->first()->classe;
    
            return [
                'classe'             => $classe,
                'matieres'           => $items->pluck('matiere'),
                'etudiants'          => $classe->etudiants,
                'etudiants_count'    => $classe->etudiants->count(),
            ];
        })->values();
    
        return response()->json([
            'classes' => $classes
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | PROFESSEUR — ASSIGNATION MATIERES / CLASSES
    |--------------------------------------------------------------------------
    */

    // Assigner une matière et une classe à un professeur
    // Route : POST /api/personnel/{professeur}/assigner
    public function assignerMatiereProfesseur(Request $request, User $professeur)
    {
        if ($professeur->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        if (!$professeur->peutEnseigner()) {
            return response()->json(['message' => 'Cet utilisateur ne peut pas enseigner'], 400);
        }

        $request->validate([
            'matiere_id' => 'required|exists:matieres,id',
            'classe_id'  => 'required|exists:classes,id',
        ]);

        $existe = ProfesseurMatiereClasse::where([
            'user_id'    => $professeur->id,
            'matiere_id' => $request->matiere_id,
            'classe_id'  => $request->classe_id,
        ])->exists();

        if ($existe) {
            return response()->json(['message' => 'Assignation déjà existante'], 409);
        }

        $assignation = ProfesseurMatiereClasse::create([
            'ecole_id'   => $request->user()->ecole_id,
            'user_id'    => $professeur->id,
            'matiere_id' => $request->matiere_id,
            'classe_id'  => $request->classe_id,
        ]);

        return response()->json([
            'message'     => 'Assignation créée',
            'assignation' => $assignation->load('matiere', 'classe')
        ], 201);
    }

    // Voir les assignations d'un professeur
    // Route : GET /api/personnel/{professeur}/assignations
    public function matieresProfesseur(Request $request, User $professeur)
    {
        if ($professeur->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $assignations = ProfesseurMatiereClasse::where('user_id', $professeur->id)
                        ->with('matiere', 'classe')
                        ->get();

        return response()->json([
            'assignations' => $assignations
        ]);
    }

    // Supprimer une assignation
    // Route : DELETE /api/assignations/{id}
    public function supprimerAssignation(Request $request, $id)
    {
        $assignation = ProfesseurMatiereClasse::find($id);

        if (!$assignation) {
            return response()->json(['message' => 'Introuvable'], 404);
        }

        if ($assignation->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $assignation->delete();

        return response()->json(['message' => 'Assignation supprimée']);
    }
}
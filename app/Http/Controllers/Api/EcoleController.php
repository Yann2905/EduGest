<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ecole;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class EcoleController extends Controller
{
    // Lister toutes les écoles
    // Route : GET /api/ecoles
    // Accessible uniquement au super admin
    public function index()
    {
        $ecoles = Ecole::withCount('users')->get();

        return response()->json([
            'ecoles' => $ecoles
        ]);
    }

    // Créer une nouvelle école
    // Route : POST /api/ecoles
    // Accessible uniquement au super admin
    public function store(Request $request)
    {
        // Validation des données envoyées par React
        $request->validate([
            'nom'       => 'required|string|max:255',
            'code'      => 'required|string|unique:ecoles,code',
            'email'     => 'required|email|unique:ecoles,email',
            'telephone' => 'nullable|string',
            'adresse'   => 'nullable|string',
            'logo'      => 'nullable|image|mimes:jpeg,png,jpg|max:2048',
            'systeme'   => 'required|in:trimestre,semestre',

            // Informations du directeur de l'école
            // Le super admin crée aussi le compte directeur en même temps
            'directeur_nom'      => 'required|string',
            'directeur_prenom'   => 'required|string',
            'directeur_email'    => 'required|email|unique:users,email',
            'directeur_password' => 'required|string|min:8',
        ]);

        // Sauvegarde du logo si fourni
        $cheminLogo = null;
        if ($request->hasFile('logo')) {
            $cheminLogo = $request->file('logo')->store('logos', 'public');
        }

        // Création de l'école
        $ecole = Ecole::create([
            'nom'       => $request->nom,
            'code'      => $request->code,
            'email'     => $request->email,
            'telephone' => $request->telephone,
            'adresse'   => $request->adresse,
            'logo'      => $cheminLogo,
            'systeme'   => $request->systeme,
            'actif'     => true,
        ]);

        // Création automatique du compte directeur de cette école
        User::create([
            'ecole_id'           => $ecole->id,
            'nom'                => $request->directeur_nom,
            'prenom'             => $request->directeur_prenom,
            'email'              => $request->directeur_email,
            'matricule'          => 'DIR-' . $ecole->code . '-001',
            'password'           => Hash::make($request->directeur_password),
            'role'               => 'directeur',
            'premiere_connexion' => true,
        ]);

        return response()->json([
            'message' => 'Ecole créée avec succès',
            'ecole'   => $ecole,
        ], 201);
    }

    // Voir les détails d'une école
    // Route : GET /api/ecoles/{id}
    // Accessible uniquement au super admin
    public function show(Ecole $ecole)
    {
        // Charge les relations de l'école
        $ecole->load(['filieres', 'classes', 'periodes']);

        return response()->json([
            'ecole' => $ecole
        ]);
    }

    // Modifier une école
    // Route : PUT /api/ecoles/{id}
    // Accessible uniquement au super admin
    public function update(Request $request, Ecole $ecole)
    {
        $request->validate([
            'nom'       => 'sometimes|string|max:255',
            'email'     => 'sometimes|email|unique:ecoles,email,' . $ecole->id,
            'telephone' => 'nullable|string',
            'adresse'   => 'nullable|string',
            'logo'      => 'nullable|image|mimes:jpeg,png,jpg|max:2048',
            'systeme'   => 'sometimes|in:trimestre,semestre',
            'actif'     => 'sometimes|boolean',
        ]);

        // Mise à jour du logo si un nouveau logo est fourni
        if ($request->hasFile('logo')) {
            // Supprime l'ancien logo
            if ($ecole->logo) {
                Storage::disk('public')->delete($ecole->logo);
            }
            $ecole->logo = $request->file('logo')->store('logos', 'public');
        }

        $ecole->update($request->except('logo'));

        return response()->json([
            'message' => 'Ecole mise à jour avec succès',
            'ecole'   => $ecole,
        ]);
    }

    // Supprimer une école
    // Route : DELETE /api/ecoles/{id}
    // Accessible uniquement au super admin
    public function destroy(Ecole $ecole)
    {
        // Supprime le logo de l'école
        if ($ecole->logo) {
            Storage::disk('public')->delete($ecole->logo);
        }

        $ecole->delete();

        return response()->json([
            'message' => 'Ecole supprimée avec succès'
        ]);
    }

    // Statistiques globales de l'école pour le directeur
    // Route : GET /api/statistiques
    // Accessible au directeur et au super admin
    public function statistiques(Request $request)
    {
        // Récupère l'école de l'utilisateur connecté
        $ecoleId = $request->user()->ecole_id;

        return response()->json([
            'statistiques' => [
                // Nombre total d'étudiants dans l'école
                'total_etudiants'  => User::where('ecole_id', $ecoleId)
                                         ->where('role', 'etudiant')
                                         ->count(),

                // Nombre total de professeurs dans l'école
                'total_professeurs' => User::where('ecole_id', $ecoleId)
                                          ->where('role', 'professeur')
                                          ->count(),

                // Nombre total de classes dans l'école
                'total_classes'    => \App\Models\Classe::where('ecole_id', $ecoleId)->count(),

                // Nombre total de filières dans l'école
                'total_filieres'   => \App\Models\Filiere::where('ecole_id', $ecoleId)->count(),
            ]
        ]);
    }
}
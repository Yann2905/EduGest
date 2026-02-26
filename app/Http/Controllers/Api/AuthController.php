<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class AuthController extends Controller
{
    // Connexion de tous les utilisateurs
    // Route : POST /api/login
    // Accessible sans token
    public function login(Request $request)
{
    // Validation des données envoyées par React
    $request->validate([
        'identifiant' => 'required|string',
        'password'    => 'required|string',
    ]);

    // Cherche d'abord par matricule (pour les étudiants)
    // puis par email (pour le personnel)
    $user = User::where('matricule', $request->identifiant)
               ->orWhere('email', $request->identifiant)
               ->first();

    // Vérification que l'utilisateur existe et que le mot de passe est correct
    if (!$user || !Hash::check($request->password, $user->password)) {
        return response()->json([
            'message' => 'Identifiant ou mot de passe incorrect'
        ], 401);
    }

    // Vérification que l'école de l'utilisateur est active
    if ($user->ecole && !$user->ecole->actif) {
        return response()->json([
            'message' => 'Votre établissement est désactivé'
        ], 403);
    }

    // Génération du token d'authentification
    $token = $user->createToken('auth_token')->plainTextToken;

    return response()->json([
        'token'              => $token,
        'role'               => $user->role,
        'premiere_connexion' => $user->premiere_connexion,
        'user'               => [
            'id'      => $user->id,
            'nom'     => $user->nom,
            'prenom'  => $user->prenom,
            'email'   => $user->email,
            'photo'   => $user->photo,
            'role'    => $user->role,
            'ecole'   => $user->ecole?->nom,
        ]
    ]);
}

    // Déconnexion de l'utilisateur connecté
    // Route : POST /api/logout
    // Nécessite un token valide
    public function logout(Request $request)
    {
        // Supprime le token actuel de l'utilisateur
        // L'utilisateur ne pourra plus faire de requêtes avec ce token
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Déconnexion réussie'
        ]);
    }

    // Récupérer les informations de l'utilisateur connecté
    // Route : GET /api/me
    // Nécessite un token valide
    public function me(Request $request)
    {
        // Récupère l'utilisateur connecté avec ses relations
        $user = $request->user()->load(['ecole', 'classe.filiere']);

        return response()->json([
            'user' => $user
        ]);
    }

    // Changement de mot de passe obligatoire à la première connexion
    // Route : POST /api/changer-mot-de-passe
    // Nécessite un token valide
    public function changerMotDePasse(Request $request)
    {
        // Validation des données envoyées par React
        $request->validate([
            'ancien_password'    => 'required|string',
            'nouveau_password'   => 'required|string|min:8|confirmed',
        ]);

        $user = $request->user();

        // Vérification que l'ancien mot de passe est correct
        if (!Hash::check($request->ancien_password, $user->password)) {
            return response()->json([
                'message' => 'Ancien mot de passe incorrect'
            ], 401);
        }

        // Mise à jour du mot de passe et de l'indicateur de première connexion
        // premiere_connexion passe à false car l'utilisateur a changé son mot de passe
        $user->update([
            'password'           => Hash::make($request->nouveau_password),
            'premiere_connexion' => false,
        ]);

        return response()->json([
            'message' => 'Mot de passe changé avec succès'
        ]);
    }

    // Mise à jour de la photo de profil de l'étudiant
    // Route : POST /api/mettre-a-jour-photo
    // Nécessite un token valide
    public function mettreAJourPhoto(Request $request)
    {
        // Validation de la photo envoyée par React
        $request->validate([
            // La photo doit être une image de type jpeg, png ou jpg
            // et ne doit pas dépasser 2 Mo
            'photo' => 'required|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        $user = $request->user();

        // Supprime l'ancienne photo si elle existe
        if ($user->photo) {
            Storage::disk('public')->delete($user->photo);
        }

        // Sauvegarde la nouvelle photo dans le dossier photos/etudiants
        $chemin = $request->file('photo')->store('photos/etudiants', 'public');

        // Met à jour le chemin de la photo dans la base de données
        $user->update(['photo' => $chemin]);

        return response()->json([
            'message' => 'Photo mise à jour avec succès',
            'photo'   => $chemin,
        ]);
    }
}
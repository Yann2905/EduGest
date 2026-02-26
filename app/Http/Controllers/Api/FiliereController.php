<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Filiere;
use App\Models\Matiere;
use Illuminate\Http\Request;

class FiliereController extends Controller
{
    // Lister toutes les filières de l'école
    // Route : GET /api/filieres
    // Accessible à la secrétaire
    public function index(Request $request)
    {
        // Récupère uniquement les filières de l'école de l'utilisateur connecté
        $filieres = Filiere::where('ecole_id', $request->user()->ecole_id)
                          ->with(['matieres', 'classes'])
                          ->get();

        return response()->json([
            'filieres' => $filieres
        ]);
    }

    // Créer une nouvelle filière
    // Route : POST /api/filieres
    // Accessible à la secrétaire
    public function store(Request $request)
    {
        $request->validate([
            'nom'         => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        $filiere = Filiere::create([
            'ecole_id'    => $request->user()->ecole_id,
            'nom'         => $request->nom,
            'description' => $request->description,
        ]);

        return response()->json([
            'message' => 'Filière créée avec succès',
            'filiere' => $filiere,
        ], 201);
    }

    // Voir les détails d'une filière
    // Route : GET /api/filieres/{id}
    // Accessible à la secrétaire
    public function show(Request $request, Filiere $filiere)
    {
        // Vérifie que la filière appartient bien à l'école de l'utilisateur
        if ($filiere->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        // Charge les matières avec leurs coefficients
        // et les classes de cette filière
        $filiere->load(['matieres', 'classes']);

        return response()->json([
            'filiere' => $filiere
        ]);
    }

    // Modifier une filière
    // Route : PUT /api/filieres/{id}
    // Accessible à la secrétaire
    public function update(Request $request, Filiere $filiere)
    {
        // Vérifie que la filière appartient bien à l'école de l'utilisateur
        if ($filiere->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $request->validate([
            'nom'         => 'sometimes|string|max:255',
            'description' => 'nullable|string',
        ]);

        $filiere->update($request->only(['nom', 'description']));

        return response()->json([
            'message' => 'Filière mise à jour avec succès',
            'filiere' => $filiere,
        ]);
    }

    // Supprimer une filière
    // Route : DELETE /api/filieres/{id}
    // Accessible à la secrétaire
    public function destroy(Request $request, Filiere $filiere)
    {
        // Vérifie que la filière appartient bien à l'école de l'utilisateur
        if ($filiere->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $filiere->delete();

        return response()->json([
            'message' => 'Filière supprimée avec succès'
        ]);
    }

    // Ajouter une matière à une filière avec son coefficient
    // Route : POST /api/filieres/{filiere}/matieres
    // Accessible à l'éducateur
    public function ajouterMatiere(Request $request, Filiere $filiere)
    {
        // Vérifie que la filière appartient bien à l'école de l'utilisateur
        if ($filiere->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $request->validate([
            'matiere_id'  => 'required|exists:matieres,id',
            'coefficient' => 'required|integer|min:1',
        ]);

        // Vérifie que la matière n'est pas déjà dans cette filière
        if ($filiere->matieres()->where('matiere_id', $request->matiere_id)->exists()) {
            return response()->json([
                'message' => 'Cette matière est déjà dans cette filière'
            ], 422);
        }

        // Ajoute la matière à la filière avec son coefficient
        // via la table intermédiaire filiere_matiere
        $filiere->matieres()->attach($request->matiere_id, [
            'coefficient' => $request->coefficient
        ]);

        return response()->json([
            'message' => 'Matière ajoutée à la filière avec succès'
        ], 201);
    }

    // Modifier le coefficient d'une matière dans une filière
    // Route : PUT /api/filieres/{filiere}/matieres/{matiere}
    // Accessible à l'éducateur
    public function modifierCoefficient(Request $request, Filiere $filiere, Matiere $matiere)
    {
        // Vérifie que la filière appartient bien à l'école de l'utilisateur
        if ($filiere->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $request->validate([
            'coefficient' => 'required|integer|min:1',
        ]);

        // Met à jour le coefficient de la matière dans cette filière
        // via la table intermédiaire filiere_matiere
        $filiere->matieres()->updateExistingPivot($matiere->id, [
            'coefficient' => $request->coefficient
        ]);

        return response()->json([
            'message' => 'Coefficient mis à jour avec succès'
        ]);
    }
}
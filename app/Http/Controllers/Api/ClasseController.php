<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Classe;
use Illuminate\Http\Request;

class ClasseController extends Controller
{
    // Lister toutes les classes de l'école
    // Route : GET /api/classes
    // Accessible à la secrétaire
    public function index(Request $request)
    {
        // Récupère uniquement les classes de l'école de l'utilisateur connecté
        // avec le nombre d'étudiants dans chaque classe
        $classes = Classe::where('ecole_id', $request->user()->ecole_id)
                        ->with(['filiere'])
                        ->withCount('etudiants')
                        ->get();

        return response()->json([
            'classes' => $classes
        ]);
    }

    // Créer une nouvelle classe
    // Route : POST /api/classes
    // Accessible à la secrétaire
    public function store(Request $request)
    {
        $request->validate([
            'filiere_id'     => 'required|exists:filieres,id',
            'nom'            => 'required|string|max:255',
            'niveau'         => 'required|integer|in:1,2',
            'annee_scolaire' => 'required|string|max:9',
        ]);

        // Vérifie que la filière appartient bien à l'école de la secrétaire
        $filiere = \App\Models\Filiere::find($request->filiere_id);
        if ($filiere->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $classe = Classe::create([
            'ecole_id'       => $request->user()->ecole_id,
            'filiere_id'     => $request->filiere_id,
            'nom'            => $request->nom,
            'niveau'         => $request->niveau,
            'annee_scolaire' => $request->annee_scolaire,
        ]);

        return response()->json([
            'message' => 'Classe créée avec succès',
            'classe'  => $classe->load('filiere'),
        ], 201);
    }

    // Voir les détails d'une classe
    // Route : GET /api/classes/{id}
    // Accessible à la secrétaire
    public function show(Request $request, Classe $classe)
    {
        // Vérifie que la classe appartient bien à l'école de l'utilisateur
        if ($classe->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        // Charge les relations de la classe
        // etudiants : liste des étudiants de cette classe
        // filiere   : la filière de cette classe avec ses matières et coefficients
        $classe->load(['filiere.matieres', 'etudiants']);

        return response()->json([
            'classe' => $classe
        ]);
    }

    // Modifier une classe
    // Route : PUT /api/classes/{id}
    // Accessible à la secrétaire
    public function update(Request $request, Classe $classe)
    {
        // Vérifie que la classe appartient bien à l'école de l'utilisateur
        if ($classe->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $request->validate([
            'filiere_id'     => 'sometimes|exists:filieres,id',
            'nom'            => 'sometimes|string|max:255',
            'niveau'         => 'sometimes|integer|in:1,2',
            'annee_scolaire' => 'sometimes|string|max:9',
        ]);

        $classe->update($request->only([
            'filiere_id',
            'nom',
            'niveau',
            'annee_scolaire',
        ]));

        return response()->json([
            'message' => 'Classe mise à jour avec succès',
            'classe'  => $classe->load('filiere'),
        ]);
    }

    // Supprimer une classe
    // Route : DELETE /api/classes/{id}
    // Accessible à la secrétaire
    public function destroy(Request $request, Classe $classe)
    {
        // Vérifie que la classe appartient bien à l'école de l'utilisateur
        if ($classe->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        // Vérifie qu'il n'y a pas d'étudiants dans cette classe
        // avant de la supprimer
        if ($classe->etudiants()->count() > 0) {
            return response()->json([
                'message' => 'Impossible de supprimer une classe qui contient des étudiants'
            ], 422);
        }

        $classe->delete();

        return response()->json([
            'message' => 'Classe supprimée avec succès'
        ]);
    }
}
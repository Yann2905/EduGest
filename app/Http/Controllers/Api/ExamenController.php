<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Examen;
use App\Models\Filiere;
use App\Models\Salle;
use Illuminate\Http\Request;

class ExamenController extends Controller
{
    // Lister tous les examens de l'école
    // Route : GET /api/examens
    // Accessible à la secrétaire
    public function index(Request $request)
    {
        $examens = Examen::where('ecole_id', $request->user()->ecole_id)
                        ->with(['filieres', 'salles'])
                        ->orderBy('annee', 'desc')
                        ->get();

        return response()->json([
            'examens' => $examens
        ]);
    }

    // Créer un nouvel examen
    // Route : POST /api/examens
    // Accessible à la secrétaire
    public function store(Request $request)
    {
        $request->validate([
            'nom'        => 'required|string|max:255',
            'type'       => 'required|string|max:50',
            'annee'      => 'required|digits:4',
            'date_debut' => 'nullable|date',
            'date_fin'   => 'nullable|date|after:date_debut',

            // Filières concernées par cet examen avec leurs seuils de points
            // ex: [{filiere_id: 1, seuil_points: 240}, {filiere_id: 2, seuil_points: 200}]
            'filieres'                => 'required|array|min:1',
            'filieres.*.filiere_id'   => 'required|exists:filieres,id',
            'filieres.*.seuil_points' => 'required|integer|min:1',
        ]);

        // Création de l'examen
        $examen = Examen::create([
            'ecole_id'   => $request->user()->ecole_id,
            'nom'        => $request->nom,
            'type'       => $request->type,
            'annee'      => $request->annee,
            'date_debut' => $request->date_debut,
            'date_fin'   => $request->date_fin,
            'statut'     => 'en_attente',
        ]);

        // Attache les filières à cet examen avec leurs seuils de points
        // via la table intermédiaire examen_filiere
        foreach ($request->filieres as $filiereData) {
            $examen->filieres()->attach($filiereData['filiere_id'], [
                'seuil_points' => $filiereData['seuil_points']
            ]);
        }

        return response()->json([
            'message' => 'Examen créé avec succès',
            'examen'  => $examen->load('filieres'),
        ], 201);
    }

    // Voir les détails d'un examen
    // Route : GET /api/examens/{id}
    // Accessible à la secrétaire
    public function show(Request $request, Examen $examen)
    {
        // Vérifie que l'examen appartient bien à l'école de l'utilisateur
        if ($examen->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        // Charge les filières avec leurs seuils de points
        // et les salles avec leurs filières assignées
        $examen->load(['filieres', 'salles', 'convocations.etudiant']);

        return response()->json([
            'examen' => $examen
        ]);
    }

    // Modifier un examen
    // Route : PUT /api/examens/{id}
    // Accessible à la secrétaire
    public function update(Request $request, Examen $examen)
    {
        // Vérifie que l'examen appartient bien à l'école de l'utilisateur
        if ($examen->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        // Empêche la modification d'un examen terminé
        if ($examen->statut === 'termine') {
            return response()->json([
                'message' => 'Impossible de modifier un examen terminé'
            ], 422);
        }

        $request->validate([
            'nom'        => 'sometimes|string|max:255',
            'date_debut' => 'sometimes|date',
            'date_fin'   => 'sometimes|date|after:date_debut',
            'statut'     => 'sometimes|in:en_attente,en_cours,termine',
        ]);

        $examen->update($request->only([
            'nom',
            'date_debut',
            'date_fin',
            'statut',
        ]));

        return response()->json([
            'message' => 'Examen mis à jour avec succès',
            'examen'  => $examen,
        ]);
    }

    // Supprimer un examen
    // Route : DELETE /api/examens/{id}
    // Accessible à la secrétaire
    public function destroy(Request $request, Examen $examen)
    {
        // Vérifie que l'examen appartient bien à l'école de l'utilisateur
        if ($examen->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        // Empêche la suppression d'un examen qui a déjà des convocations
        if ($examen->convocations()->count() > 0) {
            return response()->json([
                'message' => 'Impossible de supprimer un examen qui a déjà des candidats inscrits'
            ], 422);
        }

        // Supprime les liens avec les filières dans la table examen_filiere
        $examen->filieres()->detach();

        $examen->delete();

        return response()->json([
            'message' => 'Examen supprimé avec succès'
        ]);
    }
}
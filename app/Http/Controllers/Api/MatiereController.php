<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Matiere;
use App\Models\User;
use App\Models\ProfesseurMatiereClasse;
use Illuminate\Http\Request;

class MatiereController extends Controller
{
    // Lister toutes les matières de l'école
    // Route : GET /api/matieres
    public function index(Request $request)
    {
        $matieres = Matiere::where('ecole_id', $request->user()->ecole_id)
                          ->with(['filieres'])
                          ->get();

        return response()->json([
            'matieres' => $matieres
        ]);
    }

    // Créer une nouvelle matière
    // Route : POST /api/matieres
    public function store(Request $request)
    {
        $request->validate([
            'nom' => 'required|string|max:255',
        ]);

        $existe = Matiere::where('ecole_id', $request->user()->ecole_id)
                        ->where('nom', $request->nom)
                        ->exists();

        if ($existe) {
            return response()->json([
                'message' => 'Cette matière existe déjà dans votre école'
            ], 422);
        }

        $matiere = Matiere::create([
            'ecole_id' => $request->user()->ecole_id,
            'nom'      => $request->nom,
        ]);

        return response()->json([
            'message' => 'Matière créée avec succès',
            'matiere' => $matiere,
        ], 201);
    }

    // Voir les détails d'une matière
    // Route : GET /api/matieres/{id}
    public function show(Request $request, Matiere $matiere)
    {
        if ($matiere->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès non autorisé'], 403);
        }

        $matiere->load(['filieres']);

        return response()->json(['matiere' => $matiere]);
    }

    // Modifier une matière
    // Route : PUT /api/matieres/{id}
    public function update(Request $request, Matiere $matiere)
    {
        if ($matiere->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès non autorisé'], 403);
        }

        $request->validate([
            'nom' => 'required|string|max:255',
        ]);

        $existe = Matiere::where('ecole_id', $request->user()->ecole_id)
                        ->where('nom', $request->nom)
                        ->where('id', '!=', $matiere->id)
                        ->exists();

        if ($existe) {
            return response()->json([
                'message' => 'Une matière avec ce nom existe déjà dans votre école'
            ], 422);
        }

        $matiere->update(['nom' => $request->nom]);

        return response()->json([
            'message' => 'Matière mise à jour avec succès',
            'matiere' => $matiere,
        ]);
    }

    // Supprimer une matière
    // Route : DELETE /api/matieres/{id}
    public function destroy(Request $request, Matiere $matiere)
    {
        if ($matiere->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès non autorisé'], 403);
        }

        if ($matiere->notes()->count() > 0) {
            return response()->json([
                'message' => 'Impossible de supprimer une matière qui contient des notes'
            ], 422);
        }

        $matiere->filieres()->detach();
        $matiere->delete();

        return response()->json(['message' => 'Matière supprimée avec succès']);
    }

    // Lister les professeurs assignés à une matière
    // Route : GET /api/matieres/{id}/professeurs
    public function professeurs(Request $request, Matiere $matiere)
    {
        if ($matiere->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès non autorisé'], 403);
        }

        $assignations = ProfesseurMatiereClasse::where('matiere_id', $matiere->id)
                        ->where('ecole_id', $request->user()->ecole_id)
                        ->with(['professeur', 'classe'])
                        ->get();

        // Groupe par professeur pour affichage
        $professeurs = $assignations->groupBy('user_id')->map(function ($items) {
            return [
                'professeur' => $items->first()->professeur,
                'classes'    => $items->pluck('classe'),
                'ids'        => $items->pluck('id'),
            ];
        })->values();

        return response()->json([
            'professeurs' => $professeurs
        ]);
    }

    // Assigner un professeur à une matière pour une ou plusieurs classes
    // Route : POST /api/matieres/{id}/professeurs
    public function assignerProfesseur(Request $request, Matiere $matiere)
    {
        if ($matiere->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès non autorisé'], 403);
        }

        $request->validate([
            'user_id'    => 'required|exists:users,id',
            'classe_ids' => 'required|array|min:1',
            'classe_ids.*' => 'exists:classes,id',
        ]);

        $professeur = User::find($request->user_id);

        if (!$professeur->peutEnseigner()) {
            return response()->json([
                'message' => 'Cet utilisateur ne peut pas enseigner'
            ], 400);
        }

        $crees   = 0;
        $ignores = 0;

        foreach ($request->classe_ids as $classeId) {
            $existe = ProfesseurMatiereClasse::where([
                'user_id'    => $request->user_id,
                'matiere_id' => $matiere->id,
                'classe_id'  => $classeId,
            ])->exists();

            if ($existe) {
                $ignores++;
                continue;
            }

            ProfesseurMatiereClasse::create([
                'ecole_id'   => $request->user()->ecole_id,
                'user_id'    => $request->user_id,
                'matiere_id' => $matiere->id,
                'classe_id'  => $classeId,
            ]);

            $crees++;
        }

        $message = $crees . ' assignation(s) créée(s)';
        if ($ignores > 0) {
            $message .= ', ' . $ignores . ' déjà existante(s) ignorée(s)';
        }

        return response()->json([
            'message' => $message
        ], 201);
    }

    // Retirer un professeur d'une matière pour une classe
    // Route : DELETE /api/matieres/{matiere}/professeurs/{assignationId}
    public function retirerProfesseur(Request $request, Matiere $matiere, $assignationId)
    {
        if ($matiere->ecole_id !== $request->user()->ecole_id) {
            return response()->json(['message' => 'Accès non autorisé'], 403);
        }

        $assignation = ProfesseurMatiereClasse::find($assignationId);

        if (!$assignation) {
            return response()->json(['message' => 'Assignation introuvable'], 404);
        }

        $assignation->delete();

        return response()->json(['message' => 'Assignation supprimée avec succès']);
    }
}
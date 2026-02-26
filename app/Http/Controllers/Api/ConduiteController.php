<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conduite;
use App\Models\User;
use Illuminate\Http\Request;

class ConduiteController extends Controller
{
    // Lister toutes les notes de conduite d'une classe pour une période
    // Route : GET /api/conduites
    // Accessible à l'éducateur
    public function index(Request $request)
    {
        $request->validate([
            'classe_id'  => 'required|exists:classes,id',
            'periode_id' => 'required|exists:periodes,id',
        ]);

        // Récupère tous les étudiants de la classe
        $etudiants = User::where('classe_id', $request->classe_id)
                        ->where('role', 'etudiant')
                        ->with(['conduites' => function ($query) use ($request) {
                            // Filtre les conduites par période
                            $query->where('periode_id', $request->periode_id);
                        }])
                        ->get();

        // Formate les données pour chaque étudiant
        $donnees = $etudiants->map(function ($etudiant) {
            $conduite = $etudiant->conduites->first();
            return [
                'etudiant_id' => $etudiant->id,
                'nom'         => $etudiant->nom,
                'prenom'      => $etudiant->prenom,
                // null si la note de conduite n'a pas encore été ajoutée
                'note'        => $conduite ? $conduite->note : null,
                'conduite_id' => $conduite ? $conduite->id : null,
            ];
        });

        return response()->json([
            'conduites' => $donnees
        ]);
    }

    // Ajouter une note de conduite pour un étudiant
    // Route : POST /api/conduites
    // Accessible à l'éducateur
    public function store(Request $request)
    {
        $request->validate([
            'user_id'    => 'required|exists:users,id',
            'periode_id' => 'required|exists:periodes,id',
            'note'       => 'required|numeric|min:0|max:20',
        ]);

        // Vérifie que la note de conduite n'existe pas déjà
        // pour cet étudiant dans cette période
        $existe = Conduite::where('user_id', $request->user_id)
                         ->where('periode_id', $request->periode_id)
                         ->exists();

        if ($existe) {
            return response()->json([
                'message' => 'Une note de conduite existe déjà pour cet étudiant dans cette période'
            ], 422);
        }

        $conduite = Conduite::create([
            'ecole_id'    => $request->user()->ecole_id,
            'user_id'     => $request->user_id,
            'periode_id'  => $request->periode_id,
            'note'        => $request->note,
            // Enregistre l'identifiant de l'éducateur qui a ajouté la note
            'ajoutee_par' => $request->user()->id,
        ]);

        return response()->json([
            'message'  => 'Note de conduite ajoutée avec succès',
            'conduite' => $conduite,
        ], 201);
    }

    // Modifier une note de conduite
    // Route : PUT /api/conduites/{id}
    // Accessible à l'éducateur
    public function update(Request $request, Conduite $conduite)
    {
        // Vérifie que la conduite appartient bien à l'école de l'éducateur
        if ($conduite->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $request->validate([
            'note' => 'required|numeric|min:0|max:20',
        ]);

        $conduite->update(['note' => $request->note]);

        return response()->json([
            'message'  => 'Note de conduite mise à jour avec succès',
            'conduite' => $conduite,
        ]);
    }

    // Supprimer une note de conduite
    // Route : DELETE /api/conduites/{id}
    // Accessible à l'éducateur
    public function destroy(Request $request, Conduite $conduite)
    {
        // Vérifie que la conduite appartient bien à l'école de l'éducateur
        if ($conduite->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $conduite->delete();

        return response()->json([
            'message' => 'Note de conduite supprimée avec succès'
        ]);
    }
}
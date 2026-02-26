<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Salle;
use Illuminate\Http\Request;

class SalleController extends Controller
{
    // Lister toutes les salles de l'école
    // Route : GET /api/salles
    // Accessible à la secrétaire
    public function index(Request $request)
    {
        $salles = Salle::where('ecole_id', $request->user()->ecole_id)
                      ->get();

        return response()->json([
            'salles' => $salles
        ]);
    }

    // Créer une nouvelle salle
    // Route : POST /api/salles
    // Accessible à la secrétaire
    public function store(Request $request)
    {
        $request->validate([
            'nom'          => 'required|string|max:255',
            'capacite'     => 'required|integer|min:1',
            'localisation' => 'nullable|string|max:255',
        ]);

        // Vérifie que la salle n'existe pas déjà dans cette école
        $existe = Salle::where('ecole_id', $request->user()->ecole_id)
                      ->where('nom', $request->nom)
                      ->exists();

        if ($existe) {
            return response()->json([
                'message' => 'Une salle avec ce nom existe déjà dans votre école'
            ], 422);
        }

        $salle = Salle::create([
            'ecole_id'     => $request->user()->ecole_id,
            'nom'          => $request->nom,
            'capacite'     => $request->capacite,
            'localisation' => $request->localisation,
        ]);

        return response()->json([
            'message' => 'Salle créée avec succès',
            'salle'   => $salle,
        ], 201);
    }

    // Voir les détails d'une salle
    // Route : GET /api/salles/{id}
    // Accessible à la secrétaire
    public function show(Request $request, Salle $salle)
    {
        // Vérifie que la salle appartient bien à l'école de l'utilisateur
        if ($salle->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        return response()->json([
            'salle' => $salle
        ]);
    }

    // Modifier une salle
    // Route : PUT /api/salles/{id}
    // Accessible à la secrétaire
    public function update(Request $request, Salle $salle)
    {
        // Vérifie que la salle appartient bien à l'école de l'utilisateur
        if ($salle->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $request->validate([
            'nom'          => 'sometimes|string|max:255',
            'capacite'     => 'sometimes|integer|min:1',
            'localisation' => 'nullable|string|max:255',
        ]);

        // Vérifie que le nouveau nom n'existe pas déjà dans cette école
        if ($request->has('nom')) {
            $existe = Salle::where('ecole_id', $request->user()->ecole_id)
                          ->where('nom', $request->nom)
                          ->where('id', '!=', $salle->id)
                          ->exists();

            if ($existe) {
                return response()->json([
                    'message' => 'Une salle avec ce nom existe déjà dans votre école'
                ], 422);
            }
        }

        $salle->update($request->only([
            'nom',
            'capacite',
            'localisation',
        ]));

        return response()->json([
            'message' => 'Salle mise à jour avec succès',
            'salle'   => $salle,
        ]);
    }

    // Supprimer une salle
    // Route : DELETE /api/salles/{id}
    // Accessible à la secrétaire
    public function destroy(Request $request, Salle $salle)
    {
        // Vérifie que la salle appartient bien à l'école de l'utilisateur
        if ($salle->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        // Vérifie que la salle n'est pas utilisée dans un examen
        if ($salle->convocations()->count() > 0) {
            return response()->json([
                'message' => 'Impossible de supprimer une salle qui est utilisée dans un examen'
            ], 422);
        }

        $salle->delete();

        return response()->json([
            'message' => 'Salle supprimée avec succès'
        ]);
    }
}
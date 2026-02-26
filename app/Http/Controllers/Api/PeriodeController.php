<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Periode;
use Illuminate\Http\Request;

class PeriodeController extends Controller
{
    // Lister toutes les périodes de l'école
    // Route : GET /api/periodes
    // Accessible à l'éducateur
    public function index(Request $request)
    {
        // Récupère uniquement les périodes de l'école de l'utilisateur connecté
        // triées par numéro de période
        $periodes = Periode::where('ecole_id', $request->user()->ecole_id)
                          ->orderBy('annee_scolaire')
                          ->orderBy('numero')
                          ->get();

        return response()->json([
            'periodes' => $periodes
        ]);
    }

    // Créer une nouvelle période
    // Route : POST /api/periodes
    // Accessible à l'éducateur
    public function store(Request $request)
    {
        // Récupère le système de notation de l'école
        // pour valider le nombre de périodes autorisées
        $ecole = $request->user()->ecole;

        $request->validate([
            'nom'            => 'required|string|max:255',
            'numero'         => 'required|integer|min:1|max:' . ($ecole->systeme === 'trimestre' ? 3 : 2),
            'type'           => 'required|in:trimestre,semestre',
            'date_debut'     => 'required|date',
            'date_fin'       => 'required|date|after:date_debut',
            'annee_scolaire' => 'required|string|max:9',
        ]);

        // Vérifie que le type de période correspond au système de l'école
        // ex: on ne peut pas créer un trimestre si l'école est en semestriel
        if ($request->type !== $ecole->systeme) {
            return response()->json([
                'message' => 'Le type de période ne correspond pas au système de notation de votre école'
            ], 422);
        }

        // Vérifie que cette période n'existe pas déjà pour cette année scolaire
        $existe = Periode::where('ecole_id', $request->user()->ecole_id)
                        ->where('annee_scolaire', $request->annee_scolaire)
                        ->where('numero', $request->numero)
                        ->exists();

        if ($existe) {
            return response()->json([
                'message' => 'Cette période existe déjà pour cette année scolaire'
            ], 422);
        }

        $periode = Periode::create([
            'ecole_id'       => $request->user()->ecole_id,
            'nom'            => $request->nom,
            'numero'         => $request->numero,
            'type'           => $request->type,
            'date_debut'     => $request->date_debut,
            'date_fin'       => $request->date_fin,
            'annee_scolaire' => $request->annee_scolaire,
            'actif'          => false,
        ]);

        return response()->json([
            'message' => 'Période créée avec succès',
            'periode' => $periode,
        ], 201);
    }

    // Voir les détails d'une période
    // Route : GET /api/periodes/{id}
    // Accessible à l'éducateur
    public function show(Request $request, Periode $periode)
    {
        // Vérifie que la période appartient bien à l'école de l'utilisateur
        if ($periode->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        return response()->json([
            'periode' => $periode
        ]);
    }

    // Modifier une période
    // Route : PUT /api/periodes/{id}
    // Accessible à l'éducateur
    public function update(Request $request, Periode $periode)
    {
        // Vérifie que la période appartient bien à l'école de l'utilisateur
        if ($periode->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $request->validate([
            'nom'        => 'sometimes|string|max:255',
            'date_debut' => 'sometimes|date',
            'date_fin'   => 'sometimes|date|after:date_debut',
            'actif'      => 'sometimes|boolean',
        ]);

        // Si on active cette période on désactive toutes les autres
        // de la même année scolaire car une seule période peut être active à la fois
        if ($request->actif === true) {
            Periode::where('ecole_id', $request->user()->ecole_id)
                  ->where('annee_scolaire', $periode->annee_scolaire)
                  ->where('id', '!=', $periode->id)
                  ->update(['actif' => false]);
        }

        $periode->update($request->only([
            'nom',
            'date_debut',
            'date_fin',
            'actif',
        ]));

        return response()->json([
            'message' => 'Période mise à jour avec succès',
            'periode' => $periode,
        ]);
    }

    // Supprimer une période
    // Route : DELETE /api/periodes/{id}
    // Accessible à l'éducateur
    public function destroy(Request $request, Periode $periode)
    {
        // Vérifie que la période appartient bien à l'école de l'utilisateur
        if ($periode->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        // Vérifie qu'il n'y a pas de notes liées à cette période
        if ($periode->notes()->count() > 0) {
            return response()->json([
                'message' => 'Impossible de supprimer une période qui contient des notes'
            ], 422);
        }

        $periode->delete();

        return response()->json([
            'message' => 'Période supprimée avec succès'
        ]);
    }
}
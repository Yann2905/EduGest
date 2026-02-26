<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MoyenneMatiere;
use App\Models\Note;
use App\Models\User;
use Illuminate\Http\Request;

class MoyenneMatiereController extends Controller
{
    // Calculer la moyenne d'une matière pour toute une classe en un clic
    // Route : POST /api/moyennes-matieres/calculer/{classeId}/{matiereId}/{periodeId}
    // Accessible au professeur
    public function calculer(Request $request, $classeId, $matiereId, $periodeId)
    {
        // Récupère tous les étudiants de cette classe
        $etudiants = User::where('classe_id', $classeId)
                        ->where('role', 'etudiant')
                        ->get();

        if ($etudiants->isEmpty()) {
            return response()->json([
                'message' => 'Aucun étudiant trouvé dans cette classe'
            ], 404);
        }

        $resultats = [];

        foreach ($etudiants as $etudiant) {
            // Vérifie si la moyenne a déjà été calculée pour cet étudiant
            $dejaCalculee = MoyenneMatiere::where('user_id', $etudiant->id)
                                         ->where('matiere_id', $matiereId)
                                         ->where('periode_id', $periodeId)
                                         ->exists();

            if ($dejaCalculee) {
                // Passe à l'étudiant suivant si la moyenne est déjà calculée
                continue;
            }

            // Récupère toutes les notes de cet étudiant pour cette matière et période
            // Les notes de type devoir et examen sont toutes prises en compte
            $notes = Note::where('user_id', $etudiant->id)
                        ->where('matiere_id', $matiereId)
                        ->where('periode_id', $periodeId)
                        ->where('ecole_id', $request->user()->ecole_id)
                        ->get();

            if ($notes->isEmpty()) {
                // Passe à l'étudiant suivant si aucune note n'est trouvée
                continue;
            }

            // Calcule la moyenne : somme de toutes les notes / nombre de notes
            // ex: (11 + 15 + 09 + 14) / 4 = 12.25
            $moyenne = round($notes->sum('note') / $notes->count(), 2);

            // Sauvegarde la moyenne calculée dans la base de données
            $moyenneMatiere = MoyenneMatiere::create([
                'ecole_id'    => $request->user()->ecole_id,
                'user_id'     => $etudiant->id,
                'matiere_id'  => $matiereId,
                'classe_id'   => $classeId,
                'periode_id'  => $periodeId,
                'moyenne'     => $moyenne,
                // Enregistre l'identifiant du professeur qui a calculé la moyenne
                // Après ce calcul le professeur ne peut plus modifier les notes
                'calculee_par' => $request->user()->id,
            ]);

            $resultats[] = [
                'etudiant' => $etudiant->nom . ' ' . $etudiant->prenom,
                'moyenne'  => $moyenne,
            ];
        }

        return response()->json([
            'message'   => 'Moyennes calculées avec succès',
            'resultats' => $resultats,
        ]);
    }

    // Voir ses propres moyennes par période
    // Route : GET /api/mes-moyennes/{periodeId}
    // Accessible à l'étudiant
    public function mesMoyennes(Request $request, $periodeId)
    {
        // Récupère toutes les moyennes de l'étudiant connecté pour cette période
        // avec les informations de chaque matière et son coefficient dans la filière
        $moyennes = MoyenneMatiere::where('user_id', $request->user()->id)
                                 ->where('periode_id', $periodeId)
                                 ->with(['matiere'])
                                 ->get();

        // Récupère la filière de l'étudiant pour avoir les coefficients
        $filiere = $request->user()->classe->filiere;

        // Ajoute le coefficient de chaque matière dans la filière de l'étudiant
        $moyennesAvecCoefficients = $moyennes->map(function ($moyenne) use ($filiere) {
            // Récupère le coefficient de cette matière dans la filière de l'étudiant
            $coefficient = $filiere->matieres()
                                  ->where('matiere_id', $moyenne->matiere_id)
                                  ->first()
                                  ?->pivot->coefficient ?? 1;

            return [
                'matiere'     => $moyenne->matiere->nom,
                'moyenne'     => $moyenne->moyenne,
                'coefficient' => $coefficient,
                // Points = moyenne x coefficient
                // ex: 12.25 x 4 = 49.00
                'points'      => round($moyenne->moyenne * $coefficient, 2),
            ];
        });

        return response()->json([
            'moyennes' => $moyennesAvecCoefficients
        ]);
    }
}
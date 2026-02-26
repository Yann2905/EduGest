<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bulletin;
use App\Models\MoyenneMatiere;
use App\Models\Conduite;
use App\Models\User;
use Illuminate\Http\Request;

class BulletinController extends Controller
{
    // Calculer les moyennes générales de toute une classe en un clic
    // Route : POST /api/bulletins/calculer/{classeId}/{periodeId}
    // Accessible à l'éducateur
    public function calculerMoyennes(Request $request, $classeId, $periodeId)
    {
        // Récupère tous les étudiants de la classe
        $etudiants = User::where('classe_id', $classeId)
                        ->where('role', 'etudiant')
                        ->get();

        if ($etudiants->isEmpty()) {
            return response()->json([
                'message' => 'Aucun étudiant trouvé dans cette classe'
            ], 404);
        }

        $bulletins = [];

        foreach ($etudiants as $etudiant) {
            // Récupère la filière de l'étudiant avec ses matières et coefficients
            $filiere = $etudiant->classe->filiere;

            // Récupère toutes les moyennes de matières de cet étudiant pour cette période
            $moyennesMatieres = MoyenneMatiere::where('user_id', $etudiant->id)
                                             ->where('periode_id', $periodeId)
                                             ->get();

            if ($moyennesMatieres->isEmpty()) {
                // Passe à l'étudiant suivant si aucune moyenne n'est trouvée
                continue;
            }

            // Calcule le total des points et le total des coefficients
            $totalPoints = 0;
            $totalCoefficients = 0;

            foreach ($moyennesMatieres as $moyenneMatiere) {
                // Récupère le coefficient de cette matière dans la filière de l'étudiant
                $coefficient = $filiere->matieres()
                                      ->where('matiere_id', $moyenneMatiere->matiere_id)
                                      ->first()
                                      ?->pivot->coefficient ?? 1;

                // Ajoute les points de cette matière au total
                // Points = moyenne x coefficient
                $totalPoints      += $moyenneMatiere->moyenne * $coefficient;
                $totalCoefficients += $coefficient;
            }

            // Ajoute la note de conduite au calcul si elle existe
            $conduite = Conduite::where('user_id', $etudiant->id)
                               ->where('periode_id', $periodeId)
                               ->first();

            if ($conduite) {
                // Récupère le coefficient de la conduite dans la filière
                $coefficientConduite = $filiere->matieres()
                                              ->where('nom', 'Conduite')
                                              ->first()
                                              ?->pivot->coefficient ?? 1;

                $totalPoints      += $conduite->note * $coefficientConduite;
                $totalCoefficients += $coefficientConduite;
            }

            if ($totalCoefficients === 0) {
                continue;
            }

            // Calcule la moyenne générale
            // Moyenne = total des points / total des coefficients
            $moyenneGenerale = round($totalPoints / $totalCoefficients, 2);

            // Calcule la mention selon la moyenne générale
            $mention = Bulletin::calculerMention($moyenneGenerale);

            // Crée ou met à jour le bulletin de cet étudiant
            $bulletin = Bulletin::updateOrCreate(
                [
                    'user_id'    => $etudiant->id,
                    'periode_id' => $periodeId,
                ],
                [
                    'ecole_id'          => $request->user()->ecole_id,
                    'classe_id'         => $classeId,
                    'moyenne_generale'  => $moyenneGenerale,
                    'mention'           => $mention,
                    // Le rang sera calculé après avoir traité tous les étudiants
                    'rang'              => 0,
                    'statut'            => 'brouillon',
                ]
            );

            $bulletins[] = $bulletin;
        }

        // Calcule le rang de chaque étudiant dans la classe
        // Les étudiants sont classés du meilleur au moins bon
        $bulletinsTries = collect($bulletins)->sortByDesc('moyenne_generale')->values();

        foreach ($bulletinsTries as $rang => $bulletin) {
            $bulletin->update(['rang' => $rang + 1]);
        }

        return response()->json([
            'message'   => 'Moyennes générales calculées avec succès',
            'bulletins' => $bulletinsTries,
        ]);
    }

    // Voir le bulletin d'un étudiant pour une période
    // Route : GET /api/mon-bulletin/{periodeId}
    // Accessible à l'étudiant
    public function monBulletin(Request $request, $periodeId)
    {
        // Récupère le bulletin de l'étudiant connecté pour cette période
        $bulletin = Bulletin::where('user_id', $request->user()->id)
                           ->where('periode_id', $periodeId)
                           ->with(['periode', 'classe.filiere'])
                           ->first();

        if (!$bulletin) {
            return response()->json([
                'message' => 'Bulletin non disponible pour cette période'
            ], 404);
        }

        // Récupère les moyennes de matières de l'étudiant pour cette période
        // avec les coefficients et les points calculés
        $moyennesMatieres = MoyenneMatiere::where('user_id', $request->user()->id)
                                         ->where('periode_id', $periodeId)
                                         ->with(['matiere'])
                                         ->get();

        $filiere = $request->user()->classe->filiere;

        // Formate les données des matières avec coefficients et points
        $detailsMatieres = $moyennesMatieres->map(function ($moyenne) use ($filiere) {
            $coefficient = $filiere->matieres()
                                  ->where('matiere_id', $moyenne->matiere_id)
                                  ->first()
                                  ?->pivot->coefficient ?? 1;

            return [
                'matiere'     => $moyenne->matiere->nom,
                'moyenne'     => $moyenne->moyenne,
                'coefficient' => $coefficient,
                'points'      => round($moyenne->moyenne * $coefficient, 2),
            ];
        });

        // Récupère la note de conduite
        $conduite = Conduite::where('user_id', $request->user()->id)
                           ->where('periode_id', $periodeId)
                           ->first();

        return response()->json([
            'bulletin' => [
                'periode'          => $bulletin->periode->nom,
                'moyenne_generale' => $bulletin->moyenne_generale,
                'mention'          => $bulletin->mention,
                'rang'             => $bulletin->rang,
                'statut'           => $bulletin->statut,
                'matieres'         => $detailsMatieres,
                'conduite'         => $conduite ? $conduite->note : null,
            ]
        ]);
    }

    // Générer le bulletin d'un étudiant en PDF
    // Route : GET /api/mon-bulletin/{periodeId}/pdf
    // Accessible à l'étudiant
    public function telechargerPdf(Request $request, $periodeId)
    {
        // Cette fonctionnalité sera implémentée avec barryvdh/laravel-dompdf
        return response()->json([
            'message' => 'Fonctionnalité PDF en cours de développement'
        ]);
    }

    // Générer les bulletins de toute une classe en PDF
    // Route : GET /api/bulletins/classe/{classeId}/{periodeId}/pdf
    // Accessible à l'éducateur
    public function genererPdfClasse($classeId, $periodeId)
    {
        // Cette fonctionnalité sera implémentée avec barryvdh/laravel-dompdf
        return response()->json([
            'message' => 'Fonctionnalité PDF en cours de développement'
        ]);
    }

    // Générer les bulletins de toute une classe en Excel
    // Route : GET /api/bulletins/classe/{classeId}/{periodeId}/excel
    // Accessible à l'éducateur
    public function genererExcelClasse($classeId, $periodeId)
    {
        // Cette fonctionnalité sera implémentée avec maatwebsite/excel
        return response()->json([
            'message' => 'Fonctionnalité Excel en cours de développement'
        ]);
    }

    // Générer le PDF d'un bulletin spécifique
    // Route : GET /api/bulletins/{bulletinId}/pdf
    // Accessible à l'éducateur
    public function genererPdf($bulletinId)
    {
        // Cette fonctionnalité sera implémentée avec barryvdh/laravel-dompdf
        return response()->json([
            'message' => 'Fonctionnalité PDF en cours de développement'
        ]);
    }
}
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ResultatExamen;
use App\Models\ResultatExamenDetail;
use App\Models\Convocation;
use App\Models\MoyenneMatiere;
use App\Models\Examen;
use App\Models\User;
use Illuminate\Http\Request;

class ResultatExamenController extends Controller
{
    // Lister tous les résultats d'un examen
    // Route : GET /api/resultats-examens
    // Accessible à la secrétaire
    public function index(Request $request)
    {
        $request->validate([
            'examen_id' => 'required|exists:examens,id',
        ]);

        $resultats = ResultatExamen::where('examen_id', $request->examen_id)
                                  ->where('ecole_id', $request->user()->ecole_id)
                                  ->with(['etudiant', 'filiere', 'details.matiere'])
                                  ->orderBy('rang')
                                  ->get();

        return response()->json([
            'resultats' => $resultats
        ]);
    }

    // Publier les résultats d'un examen
    // Route : POST /api/resultats-examens/publier/{examenId}
    // Accessible à la secrétaire
    // Le système calcule automatiquement la décision admis ou recalé
    // en fonction du seuil de points défini par filière
    public function publier(Request $request, $examenId)
    {
        // Récupère l'examen avec ses filières et leurs seuils de points
        $examen = Examen::with(['filieres'])
                       ->findOrFail($examenId);

        // Vérifie que l'examen appartient bien à l'école de la secrétaire
        if ($examen->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        // Récupère toutes les convocations de cet examen
        $convocations = Convocation::where('examen_id', $examenId)
                                  ->with(['etudiant.classe.filiere'])
                                  ->get();

        if ($convocations->isEmpty()) {
            return response()->json([
                'message' => 'Aucun candidat trouvé pour cet examen'
            ], 404);
        }

        $resultatsParFiliere = [];

        foreach ($convocations as $convocation) {
            $etudiant = $convocation->etudiant;
            $filiere  = $etudiant->classe->filiere;

            // Récupère le seuil de points de la filière pour cet examen
            // via la table intermédiaire examen_filiere
            $seuilPoints = $examen->filieres()
                                 ->where('filiere_id', $filiere->id)
                                 ->first()
                                 ?->pivot->seuil_points ?? 0;

            // Récupère toutes les moyennes de matières de cet étudiant
            // pour calculer les points par matière
            $moyennesMatieres = MoyenneMatiere::where('user_id', $etudiant->id)
                                             ->where('ecole_id', $request->user()->ecole_id)
                                             ->with(['matiere'])
                                             ->get();

            // Calcule le total des points et la moyenne générale
            $totalPoints      = 0;
            $totalCoefficients = 0;
            $details           = [];

            foreach ($moyennesMatieres as $moyenneMatiere) {
                // Récupère le coefficient de cette matière dans la filière
                $coefficient = $filiere->matieres()
                                      ->where('matiere_id', $moyenneMatiere->matiere_id)
                                      ->first()
                                      ?->pivot->coefficient ?? 1;

                // Calcule les points de cette matière
                // Points = moyenne x coefficient
                $points = round($moyenneMatiere->moyenne * $coefficient, 2);

                $totalPoints       += $points;
                $totalCoefficients += $coefficient;

                // Prépare les détails de cette matière pour l'affichage
                $details[] = [
                    'matiere_id'  => $moyenneMatiere->matiere_id,
                    'note'        => $moyenneMatiere->moyenne,
                    'coefficient' => $coefficient,
                    'points'      => $points,
                ];
            }

            // Calcule la moyenne générale de l'examen
            $moyenne = $totalCoefficients > 0
                     ? round($totalPoints / $totalCoefficients, 2)
                     : 0;

            // Calcule automatiquement la décision
            // Si total points >= seuil alors ADMIS sinon RECALE
            $decision = ResultatExamen::calculerDecision($totalPoints, $seuilPoints);

            // Calcule la mention selon la moyenne
            $mention = ResultatExamen::calculerMention($moyenne);

            // Crée ou met à jour le résultat de cet étudiant
            $resultat = ResultatExamen::updateOrCreate(
                [
                    'user_id'   => $etudiant->id,
                    'examen_id' => $examenId,
                ],
                [
                    'ecole_id'     => $request->user()->ecole_id,
                    'filiere_id'   => $filiere->id,
                    'numero_table' => $convocation->numero_table,
                    'photo'        => $etudiant->photo,
                    'moyenne'      => $moyenne,
                    'mention'      => $mention,
                    'decision'     => $decision,
                    // Le rang sera calculé après avoir traité tous les candidats
                    'rang'         => 0,
                ]
            );

            // Supprime les anciens détails si ils existent
            // et recrée les nouveaux détails de notes par matière
            $resultat->details()->delete();

            foreach ($details as $detail) {
                ResultatExamenDetail::create([
                    'resultat_examen_id' => $resultat->id,
                    'matiere_id'         => $detail['matiere_id'],
                    'note'               => $detail['note'],
                    'coefficient'        => $detail['coefficient'],
                    'points'             => $detail['points'],
                ]);
            }

            // Groupe les résultats par filière pour calculer le rang par filière
            $resultatsParFiliere[$filiere->id][] = $resultat;
        }

        // Calcule le rang de chaque candidat par filière
        // Les candidats sont classés du meilleur au moins bon
        foreach ($resultatsParFiliere as $filiereId => $resultats) {
            $resultsTries = collect($resultats)
                           ->sortByDesc('moyenne')
                           ->values();

            foreach ($resultsTries as $rang => $resultat) {
                $resultat->update(['rang' => $rang + 1]);
            }
        }

        // Met à jour le statut de l'examen à terminé
        $examen->update(['statut' => 'termine']);

        return response()->json([
            'message' => 'Résultats publiés avec succès'
        ]);
    }

    // Recherche publique d'un résultat par numéro de table
    // Route : GET /api/resultats/recherche/{numeroTable}
    // Accessible sans connexion par n'importe qui
    public function recherchePublique($numeroTable)
    {
        // Recherche le résultat par numéro de table
        $resultat = ResultatExamen::where('numero_table', $numeroTable)
                                 ->with([
                                     'etudiant',
                                     'examen',
                                     'filiere',
                                     // Charge les détails des notes par matière
                                     // avec le nom de chaque matière
                                     'details.matiere',
                                 ])
                                 ->first();

        if (!$resultat) {
            return response()->json([
                'message' => 'Aucun résultat trouvé pour ce numéro de table'
            ], 404);
        }

        // Formate les données pour l'affichage public
        return response()->json([
            'resultat' => [
                // Informations en haut de la page
                'photo'         => $resultat->photo,
                'nom'           => $resultat->etudiant->nom,
                'prenom'        => $resultat->etudiant->prenom,
                'numero_table'  => $resultat->numero_table,
                'examen'        => $resultat->examen->nom,
                'filiere'       => $resultat->filiere->nom,
                'decision'      => $resultat->decision,
                'moyenne'       => $resultat->moyenne,
                'mention'       => $resultat->mention,
                'rang'          => $resultat->rang,

                // Tableau détaillé des notes en bas de la page
                // Matière | Note | Coeff | Points
                'details'       => $resultat->details->map(function ($detail) {
                    return [
                        'matiere'     => $detail->matiere->nom,
                        'note'        => $detail->note,
                        'coefficient' => $detail->coefficient,
                        'points'      => $detail->points,
                    ];
                }),

                // Total des points et des coefficients
                'total_points'      => $resultat->details->sum('points'),
                'total_coefficients' => $resultat->details->sum('coefficient'),
            ]
        ]);
    }

    // Voir ses propres résultats d'examens
    // Route : GET /api/mes-resultats-examens
    // Accessible à l'étudiant connecté
    public function mesResultats(Request $request)
    {
        $resultats = ResultatExamen::where('user_id', $request->user()->id)
                                  ->with(['examen', 'filiere', 'details.matiere'])
                                  ->get();

        return response()->json([
            'resultats' => $resultats
        ]);
    }

    // Créer un résultat manuellement si nécessaire
    // Route : POST /api/resultats-examens
    // Accessible à la secrétaire
    public function store(Request $request)
    {
        // La publication automatique via la méthode publier() est recommandée
        // Cette méthode existe pour des cas exceptionnels de saisie manuelle
        $request->validate([
            'user_id'      => 'required|exists:users,id',
            'examen_id'    => 'required|exists:examens,id',
            'filiere_id'   => 'required|exists:filieres,id',
            'numero_table' => 'required|string',
            'moyenne'      => 'required|numeric|min:0|max:20',
            'observation'  => 'nullable|string',
        ]);

        $resultat = ResultatExamen::create([
            'ecole_id'     => $request->user()->ecole_id,
            'user_id'      => $request->user_id,
            'examen_id'    => $request->examen_id,
            'filiere_id'   => $request->filiere_id,
            'numero_table' => $request->numero_table,
            'photo'        => User::find($request->user_id)->photo,
            'moyenne'      => $request->moyenne,
            'mention'      => ResultatExamen::calculerMention($request->moyenne),
            'decision'     => 'recale',
            'rang'         => 0,
            'observation'  => $request->observation,
        ]);

        return response()->json([
            'message'  => 'Résultat créé avec succès',
            'resultat' => $resultat,
        ], 201);
    }

    // Modifier un résultat
    // Route : PUT /api/resultats-examens/{id}
    // Accessible à la secrétaire
    public function update(Request $request, ResultatExamen $resultatExamen)
    {
        // Vérifie que le résultat appartient bien à l'école de la secrétaire
        if ($resultatExamen->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $request->validate([
            'observation' => 'nullable|string',
        ]);

        $resultatExamen->update($request->only(['observation']));

        return response()->json([
            'message'  => 'Résultat mis à jour avec succès',
            'resultat' => $resultatExamen,
        ]);
    }

    // Supprimer un résultat
    // Route : DELETE /api/resultats-examens/{id}
    // Accessible à la secrétaire
    public function destroy(Request $request, ResultatExamen $resultatExamen)
    {
        // Vérifie que le résultat appartient bien à l'école de la secrétaire
        if ($resultatExamen->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        // Supprime aussi les détails de notes liés à ce résultat
        $resultatExamen->details()->delete();
        $resultatExamen->delete();

        return response()->json([
            'message' => 'Résultat supprimé avec succès'
        ]);
    }
}
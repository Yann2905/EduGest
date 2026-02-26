<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BulletinAnnuel;
use App\Models\Bulletin;
use App\Models\User;
use App\Models\Periode;
use Illuminate\Http\Request;

class BulletinAnnuelController extends Controller
{
    // Calculer la moyenne annuelle de toute une classe en un clic
    // Route : POST /api/bulletins-annuels/calculer/{classeId}/{anneeScolaire}
    // Accessible à l'éducateur
    public function calculerMoyenneAnnuelle(Request $request, $classeId, $anneeScolaire)
    {
        // Récupère le système de notation de l'école
        // trimestre = 3 périodes, semestre = 2 périodes
        $systeme = $request->user()->ecole->systeme;

        // Récupère toutes les périodes de cette année scolaire
        $periodes = Periode::where('ecole_id', $request->user()->ecole_id)
                          ->where('annee_scolaire', $anneeScolaire)
                          ->orderBy('numero')
                          ->get();

        // Vérifie que toutes les périodes sont disponibles
        // 3 périodes pour le trimestriel, 2 pour le semestriel
        $nombrePeriodesAttendues = $systeme === 'trimestre' ? 3 : 2;

        if ($periodes->count() < $nombrePeriodesAttendues) {
            return response()->json([
                'message' => 'Toutes les périodes ne sont pas encore disponibles pour cette année scolaire'
            ], 422);
        }

        // Récupère tous les étudiants de la classe
        $etudiants = User::where('classe_id', $classeId)
                        ->where('role', 'etudiant')
                        ->get();

        if ($etudiants->isEmpty()) {
            return response()->json([
                'message' => 'Aucun étudiant trouvé dans cette classe'
            ], 404);
        }

        $bulletinsAnnuels = [];

        foreach ($etudiants as $etudiant) {
            // Récupère les bulletins de cet étudiant pour chaque période
            $bulletins = Bulletin::where('user_id', $etudiant->id)
                                ->whereIn('periode_id', $periodes->pluck('id'))
                                ->orderBy('periode_id')
                                ->get();

            // Vérifie que tous les bulletins de toutes les périodes sont disponibles
            if ($bulletins->count() < $nombrePeriodesAttendues) {
                // Passe à l'étudiant suivant si tous les bulletins ne sont pas disponibles
                continue;
            }

            // Prépare les données des moyennes par période
            $moyennePeriode1 = $bulletins->get(0)?->moyenne_generale;
            $moyennePeriode2 = $bulletins->get(1)?->moyenne_generale;
            $moyennePeriode3 = $systeme === 'trimestre' ? $bulletins->get(2)?->moyenne_generale : null;

            // Calcule la moyenne annuelle selon le système de notation
            // Trimestriel : (moy_p1 + moy_p2 + moy_p3) / 3
            // Semestriel  : (moy_p1 + moy_p2) / 2
            if ($systeme === 'trimestre') {
                $moyenneAnnuelle = round(
                    ($moyennePeriode1 + $moyennePeriode2 + $moyennePeriode3) / 3,
                    2
                );
            } else {
                $moyenneAnnuelle = round(
                    ($moyennePeriode1 + $moyennePeriode2) / 2,
                    2
                );
            }

            // Calcule la mention annuelle selon la moyenne annuelle
            $mention = BulletinAnnuel::calculerMention($moyenneAnnuelle);

            // Crée ou met à jour le bulletin annuel de cet étudiant
            $bulletinAnnuel = BulletinAnnuel::updateOrCreate(
                [
                    'user_id'        => $etudiant->id,
                    'annee_scolaire' => $anneeScolaire,
                ],
                [
                    'ecole_id'          => $request->user()->ecole_id,
                    'classe_id'         => $classeId,
                    'moyenne_periode_1' => $moyennePeriode1,
                    'moyenne_periode_2' => $moyennePeriode2,
                    'moyenne_periode_3' => $moyennePeriode3,
                    'moyenne_annuelle'  => $moyenneAnnuelle,
                    'mention_annuelle'  => $mention,
                    // Le rang annuel sera calculé après avoir traité tous les étudiants
                    'rang_annuel'       => 0,
                    'statut'            => 'brouillon',
                ]
            );

            $bulletinsAnnuels[] = $bulletinAnnuel;
        }

        // Calcule le rang annuel de chaque étudiant dans la classe
        // Les étudiants sont classés du meilleur au moins bon
        $bulletinsTries = collect($bulletinsAnnuels)
                         ->sortByDesc('moyenne_annuelle')
                         ->values();

        foreach ($bulletinsTries as $rang => $bulletin) {
            $bulletin->update(['rang_annuel' => $rang + 1]);
        }

        return response()->json([
            'message'          => 'Moyennes annuelles calculées avec succès',
            'bulletins_annuels' => $bulletinsTries,
        ]);
    }

    // Voir le bulletin annuel de l'étudiant connecté
    // Route : GET /api/mon-bulletin-annuel/{anneeScolaire}
    // Accessible à l'étudiant
    public function monBulletinAnnuel(Request $request, $anneeScolaire)
    {
        // Récupère le bulletin annuel de l'étudiant connecté
        $bulletinAnnuel = BulletinAnnuel::where('user_id', $request->user()->id)
                                       ->where('annee_scolaire', $anneeScolaire)
                                       ->with(['classe.filiere'])
                                       ->first();

        if (!$bulletinAnnuel) {
            return response()->json([
                'message' => 'Bulletin annuel non disponible pour cette année scolaire'
            ], 404);
        }

        // Récupère le système de notation de l'école
        $systeme = $request->user()->ecole->systeme;

        // Formate les données du bulletin annuel
        $donnees = [
            'annee_scolaire'    => $bulletinAnnuel->annee_scolaire,
            'classe'            => $bulletinAnnuel->classe->nom,
            'filiere'           => $bulletinAnnuel->classe->filiere->nom,
            'moyenne_annuelle'  => $bulletinAnnuel->moyenne_annuelle,
            'mention_annuelle'  => $bulletinAnnuel->mention_annuelle,
            'rang_annuel'       => $bulletinAnnuel->rang_annuel,
            'decision'          => $bulletinAnnuel->decision,
            'statut'            => $bulletinAnnuel->statut,
        ];

        // Ajoute les moyennes par période selon le système de notation
        if ($systeme === 'trimestre') {
            $donnees['moyennes'] = [
                '1er Trimestre' => $bulletinAnnuel->moyenne_periode_1,
                '2eme Trimestre' => $bulletinAnnuel->moyenne_periode_2,
                '3eme Trimestre' => $bulletinAnnuel->moyenne_periode_3,
            ];
        } else {
            $donnees['moyennes'] = [
                '1er Semestre' => $bulletinAnnuel->moyenne_periode_1,
                '2eme Semestre' => $bulletinAnnuel->moyenne_periode_2,
            ];
        }

        return response()->json([
            'bulletin_annuel' => $donnees
        ]);
    }
}
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Note;
use App\Models\User;
use App\Models\MoyenneMatiere;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    // Récupérer le tableau de notes d'une classe
    // Route : GET /api/notes/tableau
    // Retourne : étudiants + sessions de notes + valeurs
    public function tableau(Request $request)
    {
        $request->validate([
            'classe_id'  => 'required|exists:classes,id',
            'matiere_id' => 'required|exists:matieres,id',
            'periode_id' => 'required|exists:periodes,id',
        ]);

        // Récupère les étudiants de la classe
        $etudiants = User::where('ecole_id', $request->user()->ecole_id)
                         ->where('classe_id', $request->classe_id)
                         ->where('role', 'etudiant')
                         ->orderBy('nom')
                         ->get(['id', 'nom', 'prenom', 'matricule']);

        // Récupère toutes les notes de cette classe/matière/période
        $notes = Note::where('ecole_id', $request->user()->ecole_id)
                     ->where('classe_id', $request->classe_id)
                     ->where('matiere_id', $request->matiere_id)
                     ->where('periode_id', $request->periode_id)
                     ->get();

        // Groupe les notes par session (type + date)
        // Une session = une colonne dans le tableau
        $sessions = $notes->groupBy(function ($note) {
            return $note->type . '|' . $note->date_note;
        })->map(function ($items, $key) {
            [$type, $date] = explode('|', $key);
            return [
                'key'   => $key,
                'type'  => $type,
                'date'  => $date,
                'notes' => $items->pluck('note', 'user_id'),
            ];
        })->values();

        return response()->json([
            'etudiants' => $etudiants,
            'sessions'  => $sessions,
        ]);
    }

    // Créer une session de notes et enregistrer les valeurs
    // Route : POST /api/notes/enregistrer
    public function enregistrer(Request $request)
    {
        $request->validate([
            'classe_id'  => 'required|exists:classes,id',
            'matiere_id' => 'required|exists:matieres,id',
            'periode_id' => 'required|exists:periodes,id',
            'type'       => 'required|in:interrogation,devoir,examen blanc,compo',
            'date_note'  => 'required|date',
            'notes'      => 'required|array',
            // Chaque note est optionnelle (étudiant absent = case vide)
            'notes.*.user_id' => 'required|exists:users,id',
            'notes.*.note'    => 'nullable|numeric|min:0|max:20',
        ]);

        // Vérifie que la moyenne n'a pas été calculée
        $moyenneCalculee = MoyenneMatiere::where('ecole_id', $request->user()->ecole_id)
                                         ->where('classe_id', $request->classe_id)
                                         ->where('matiere_id', $request->matiere_id)
                                         ->where('periode_id', $request->periode_id)
                                         ->exists();

        if ($moyenneCalculee) {
            return response()->json([
                'message' => 'Impossible d\'ajouter des notes car la moyenne a déjà été calculée'
            ], 422);
        }

        // Supprime les anciennes notes de cette session si elle existe déjà
        Note::where('ecole_id', $request->user()->ecole_id)
            ->where('classe_id', $request->classe_id)
            ->where('matiere_id', $request->matiere_id)
            ->where('periode_id', $request->periode_id)
            ->where('type', $request->type)
            ->where('date_note', $request->date_note)
            ->delete();

        // Enregistre les notes non vides uniquement
        $notesEnregistrees = 0;
        foreach ($request->notes as $item) {
            // Case vide = étudiant absent → on ne crée pas de note
            if ($item['note'] === null || $item['note'] === '') {
                continue;
            }

            Note::create([
                'ecole_id'   => $request->user()->ecole_id,
                'user_id'    => $item['user_id'],
                'matiere_id' => $request->matiere_id,
                'classe_id'  => $request->classe_id,
                'periode_id' => $request->periode_id,
                'type'       => $request->type,
                'date_note'  => $request->date_note,
                'note'       => $item['note'],
            ]);

            $notesEnregistrees++;
        }

        return response()->json([
            'message' => $notesEnregistrees . ' note(s) enregistrée(s) avec succès',
        ], 201);
    }

    // Supprimer une session complète (colonne entière)
    // Route : DELETE /api/notes/session
    public function supprimerSession(Request $request)
    {
        $request->validate([
            'classe_id'  => 'required|exists:classes,id',
            'matiere_id' => 'required|exists:matieres,id',
            'periode_id' => 'required|exists:periodes,id',
            'type'       => 'required|in:interrogation,devoir,examen blanc,compo',
            'date_note'  => 'required|date',
        ]);

        Note::where('ecole_id', $request->user()->ecole_id)
            ->where('classe_id', $request->classe_id)
            ->where('matiere_id', $request->matiere_id)
            ->where('periode_id', $request->periode_id)
            ->where('type', $request->type)
            ->where('date_note', $request->date_note)
            ->delete();

        return response()->json([
            'message' => 'Session de notes supprimée avec succès'
        ]);
    }

    // Voir ses propres notes par période (étudiant)
    // Route : GET /api/mes-notes
    public function mesNotes(Request $request)
    {
        $notes = Note::where('user_id', $request->user()->id)
                     ->when($request->periode_id, fn($q) =>
                         $q->where('periode_id', $request->periode_id)
                     )
                     ->with(['matiere', 'periode'])
                     ->get();

        $notesParMatiere = $notes->groupBy('matiere_id')->map(function ($items) {
            return [
                'matiere' => $items->first()->matiere->nom,
                'notes'   => $items->map(fn($n) => [
                    'note'      => $n->note,
                    'type'      => $n->type,
                    'date_note' => $n->date_note,
                ]),
            ];
        })->values();

        return response()->json([
            'notes' => $notesParMatiere
        ]);
    }

    // Calculer la moyenne d'une matière pour toute la classe
    // Route : POST /api/notes/calculer-moyenne
    public function calculerMoyenne(Request $request)
    {
        $request->validate([
            'classe_id'  => 'required|exists:classes,id',
            'matiere_id' => 'required|exists:matieres,id',
            'periode_id' => 'required|exists:periodes,id',
        ]);

        $etudiants = User::where('ecole_id', $request->user()->ecole_id)
                        ->where('classe_id', $request->classe_id)
                        ->where('role', 'etudiant')
                        ->get();

        if ($etudiants->isEmpty()) {
            return response()->json([
                'message' => 'Aucun étudiant dans cette classe'
            ], 404);
        }

        $calculees = 0;

        foreach ($etudiants as $etudiant) {
            $notes = Note::where('user_id', $etudiant->id)
                        ->where('matiere_id', $request->matiere_id)
                        ->where('periode_id', $request->periode_id)
                        ->get();

            // Si l'étudiant n'a aucune note on passe
            if ($notes->isEmpty()) continue;

            // Calcul pondéré selon le type
            // compo et examen blanc = coefficient 2
            // interrogation et devoir = coefficient 1
            $totalPoints = 0;
            $totalCoeff  = 0;

            foreach ($notes as $note) {
                $coeff = in_array($note->type, ['compo', 'examen blanc']) ? 2 : 1;
                $totalPoints += $note->note * $coeff;
                $totalCoeff  += $coeff;
            }

            $moyenne = $totalCoeff > 0 ? round($totalPoints / $totalCoeff, 2) : 0;

            // Enregistre ou met à jour la moyenne
            // calculee_par = ID du professeur connecté
            MoyenneMatiere::updateOrCreate(
                [
                    'ecole_id'   => $request->user()->ecole_id,
                    'user_id'    => $etudiant->id,
                    'matiere_id' => $request->matiere_id,
                    'classe_id'  => $request->classe_id,
                    'periode_id' => $request->periode_id,
                ],
                [
                    'moyenne'      => $moyenne,
                    'calculee_par' => $request->user()->id,
                ]
            );

            $calculees++;
        }

        return response()->json([
            'message'   => $calculees . ' moyenne(s) calculée(s) avec succès',
            'calculees' => $calculees,
        ]);
    }

    // Voir les moyennes calculées d'une classe pour une matière et période
    // Route : GET /api/notes/moyennes
    public function moyennes(Request $request)
    {
        $request->validate([
            'classe_id'  => 'required|exists:classes,id',
            'matiere_id' => 'required|exists:matieres,id',
            'periode_id' => 'required|exists:periodes,id',
        ]);

        $moyennes = MoyenneMatiere::where('ecole_id', $request->user()->ecole_id)
                                ->where('classe_id', $request->classe_id)
                                ->where('matiere_id', $request->matiere_id)
                                ->where('periode_id', $request->periode_id)
                                ->with(['etudiant'])
                                ->orderBy('moyenne', 'desc')
                                ->get();

        return response()->json([
            'moyennes' => $moyennes
        ]);
    }

}
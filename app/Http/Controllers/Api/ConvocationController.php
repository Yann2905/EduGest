<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Convocation;
use App\Models\Examen;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use App\Mail\ConvocationExamen;

class ConvocationController extends Controller
{
    // Attribuer automatiquement les salles et numéros de table aux candidats
    // Route : POST /api/convocations/attribuer/{examenId}
    // Accessible à la secrétaire
    public function attribuerAutomatiquement(Request $request, $examenId)
    {
        // Récupère l'examen avec ses filières et salles disponibles
        $examen = Examen::with(['filieres', 'salles'])
                       ->findOrFail($examenId);

        // Vérifie que l'examen appartient bien à l'école de la secrétaire
        if ($examen->ecole_id !== $request->user()->ecole_id) {
            return response()->json([
                'message' => 'Accès non autorisé'
            ], 403);
        }

        // Vérifie que des salles sont disponibles pour cet examen
        if ($examen->salles->isEmpty()) {
            return response()->json([
                'message' => 'Aucune salle disponible pour cet examen'
            ], 422);
        }

        // Récupère toutes les salles disponibles pour cet examen
        // triées par capacité décroissante pour optimiser la répartition
        $sallesDisponibles = $examen->salles->sortByDesc('capacite')->values();

        // Index de la salle courante et places restantes
        $indexSalle    = 0;
        $placesRestantes = $sallesDisponibles[$indexSalle]->capacite;
        $convocations  = [];

        // Traite chaque filière séparément pour ne jamais mélanger les étudiants
        foreach ($examen->filieres as $filiere) {
            // Récupère tous les étudiants de cette filière
            // via leurs classes qui appartiennent à cette filière
            $etudiants = User::where('ecole_id', $request->user()->ecole_id)
                            ->where('role', 'etudiant')
                            ->whereHas('classe', function ($query) use ($filiere) {
                                $query->where('filiere_id', $filiere->id);
                            })
                            ->get();

            if ($etudiants->isEmpty()) {
                continue;
            }

            foreach ($etudiants as $etudiant) {
                // Vérifie si l'étudiant est déjà inscrit à cet examen
                $dejaInscrit = Convocation::where('user_id', $etudiant->id)
                                         ->where('examen_id', $examenId)
                                         ->exists();

                if ($dejaInscrit) {
                    continue;
                }

                // Vérifie si la salle courante est pleine
                // Si oui on passe à la salle suivante
                if ($placesRestantes === 0) {
                    $indexSalle++;

                    // Vérifie qu'il reste des salles disponibles
                    if ($indexSalle >= $sallesDisponibles->count()) {
                        return response()->json([
                            'message' => 'Plus assez de salles disponibles pour accueillir tous les candidats'
                        ], 422);
                    }

                    $placesRestantes = $sallesDisponibles[$indexSalle]->capacite;
                }

                // Génère le numéro de table automatiquement
                // Format : BTS-2024-00001
                $numeroTable = $examen->genererNumeroTable();

                // Attribue la salle actuelle et le numéro de table à ce candidat
                $convocation = Convocation::create([
                    'ecole_id'    => $request->user()->ecole_id,
                    'user_id'     => $etudiant->id,
                    'examen_id'   => $examenId,
                    'salle_id'    => $sallesDisponibles[$indexSalle]->id,
                    'numero_table' => $numeroTable,
                    'statut_email' => 'en_attente',
                ]);

                // Enregistre la filière assignée à cette salle pour cet examen
                // via la table salle_examen si ce n'est pas déjà fait
                if (!$examen->salles()->where('salle_id', $sallesDisponibles[$indexSalle]->id)->exists()) {
                    $examen->salles()->attach($sallesDisponibles[$indexSalle]->id, [
                        'filiere_id' => $filiere->id
                    ]);
                }

                $convocations[] = $convocation;

                // Décrémente le nombre de places restantes dans la salle courante
                $placesRestantes--;
            }
        }

        return response()->json([
            'message'      => 'Salles et numéros de table attribués avec succès',
            'convocations' => $convocations,
        ]);
    }

    // Envoyer les emails de convocation à tous les candidats
    // Route : POST /api/convocations/envoyer-emails/{examenId}
    // Accessible à la secrétaire
    public function envoyerEmails(Request $request, $examenId)
    {
        // Récupère toutes les convocations dont l'email n'a pas encore été envoyé
        $convocations = Convocation::where('examen_id', $examenId)
                                  ->where('statut_email', 'en_attente')
                                  ->with(['etudiant', 'examen', 'salle'])
                                  ->get();

        if ($convocations->isEmpty()) {
            return response()->json([
                'message' => 'Aucun email en attente d envoi'
            ], 404);
        }

        $envoyes = 0;
        $echecs  = 0;

        foreach ($convocations as $convocation) {
            try {
                // Envoie l'email de convocation à l'étudiant
                Mail::to($convocation->etudiant->email)
                    ->send(new ConvocationExamen($convocation));

                // Met à jour le statut de l'email à envoye
                $convocation->update([
                    'statut_email'    => 'envoye',
                    'email_envoye_le' => now(),
                ]);

                $envoyes++;

            } catch (\Exception $e) {
                // En cas d'erreur on marque l'email comme échoué
                $convocation->update(['statut_email' => 'echec']);
                $echecs++;
            }
        }

        return response()->json([
            'message' => 'Envoi des emails terminé',
            'envoyes' => $envoyes,
            'echecs'  => $echecs,
        ]);
    }

    // Télécharger la liste complète des candidats en PDF
    // Route : GET /api/convocations/{examenId}/liste/pdf
    // Accessible à la secrétaire
    public function telechargerListePdf($examenId)
    {
        // Cette fonctionnalité sera implémentée avec barryvdh/laravel-dompdf
        return response()->json([
            'message' => 'Fonctionnalité PDF en cours de développement'
        ]);
    }

    // Télécharger la liste complète des candidats en Excel
    // Route : GET /api/convocations/{examenId}/liste/excel
    // Accessible à la secrétaire
    public function telechargerListeExcel($examenId)
    {
        // Cette fonctionnalité sera implémentée avec maatwebsite/excel
        return response()->json([
            'message' => 'Fonctionnalité Excel en cours de développement'
        ]);
    }

    // Télécharger la liste des candidats par filière en PDF
    // Route : GET /api/convocations/{examenId}/liste/filiere/{filiereId}/pdf
    // Accessible à la secrétaire
    public function telechargerListeParFilierePdf($examenId, $filiereId)
    {
        // Cette fonctionnalité sera implémentée avec barryvdh/laravel-dompdf
        return response()->json([
            'message' => 'Fonctionnalité PDF en cours de développement'
        ]);
    }

    // Télécharger la liste des candidats par salle en PDF
    // Route : GET /api/convocations/{examenId}/liste/salle/{salleId}/pdf
    // Accessible à la secrétaire
    public function telechargerListeParSallePdf($examenId, $salleId)
    {
        // Cette fonctionnalité sera implémentée avec barryvdh/laravel-dompdf
        return response()->json([
            'message' => 'Fonctionnalité PDF en cours de développement'
        ]);
    }
}
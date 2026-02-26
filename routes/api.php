<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EcoleController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\FiliereController;
use App\Http\Controllers\Api\ClasseController;
use App\Http\Controllers\Api\MatiereController;
use App\Http\Controllers\Api\PeriodeController;
use App\Http\Controllers\Api\NoteController;
use App\Http\Controllers\Api\MoyenneMatiereController;
use App\Http\Controllers\Api\ConduiteController;
use App\Http\Controllers\Api\BulletinController;
use App\Http\Controllers\Api\BulletinAnnuelController;
use App\Http\Controllers\Api\ExamenController;
use App\Http\Controllers\Api\SalleController;
use App\Http\Controllers\Api\ConvocationController;
use App\Http\Controllers\Api\ResultatExamenController;

/*
|--------------------------------------------------------------------------
| Routes publiques
|--------------------------------------------------------------------------
*/
Route::post('/login', [AuthController::class, 'login']);
Route::get('/resultats/recherche', [ResultatExamenController::class, 'recherchePublique']);

/*
|--------------------------------------------------------------------------
| Routes protégées
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    // Accessibles à tous les rôles connectés
    Route::post('/logout',               [AuthController::class, 'logout']);
    Route::get('/me',                    [AuthController::class, 'me']);
    Route::post('/changer-mot-de-passe', [AuthController::class, 'changerMotDePasse']);
    Route::post('/mettre-a-jour-photo',  [AuthController::class, 'mettreAJourPhoto']);

    /*
    |--------------------------------------------------------------------------
    | LECTURE PARTAGÉE — GET uniquement
    | Accessible à tous sauf etudiant et super_admin
    | IMPORTANT : doit être défini AVANT les groupes spécifiques
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:educateur,secretaire,directeur,professeur,etudiant')->group(function () {

        // Filières — lecture seule
        Route::get('/filieres',           [FiliereController::class, 'index']);
        Route::get('/filieres/{filiere}', [FiliereController::class, 'show']);

        // Classes — lecture seule
        Route::get('/classes',            [ClasseController::class,  'index']);
        Route::get('/classes/{classe}',   [ClasseController::class,  'show']);

        // Périodes — lecture seule
        Route::get('/periodes',           [PeriodeController::class, 'index']);
        Route::get('/periodes/{periode}', [PeriodeController::class, 'show']);
        Route::post('/periodes',             [PeriodeController::class, 'store']);
        Route::put('/periodes/{periode}',    [PeriodeController::class, 'update']);
        // Matières — lecture seule
        Route::get('/matieres',           [MatiereController::class, 'index']);
        Route::get('/matieres/{matiere}', [MatiereController::class, 'show']);

        // Personnel — lecture seule
        Route::get('/personnel',          [UserController::class, 'listePersonnel']);

        // Etudiants — lecture seule
        Route::get('/etudiants',            [UserController::class, 'index']);
        Route::get('/etudiants/{etudiant}', [UserController::class, 'show']);
    });

    /*
    |--------------------------------------------------------------------------
    | Super Admin
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:super_admin')->group(function () {
        Route::apiResource('/ecoles', EcoleController::class);
    });

    /*
    |--------------------------------------------------------------------------
    | Directeur — personnel uniquement
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:directeur')->group(function () {
        Route::get('/statistiques',           [EcoleController::class, 'statistiques']);
        Route::post('/personnel',             [UserController::class, 'creerPersonnel']);
        Route::put('/personnel/{user}',       [UserController::class, 'modifierPersonnel']);
        Route::delete('/personnel/{user}',    [UserController::class, 'supprimerPersonnel']);
        Route::get('/personnel/{professeur}/assignations', [UserController::class, 'matieresProfesseur']);
    });

    /*
    |--------------------------------------------------------------------------
    | Educateur — POST/PUT/DELETE uniquement (les GET sont dans le groupe partagé)
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:educateur')->group(function () {

        // Périodes — écriture seulement
        Route::post('/periodes',             [PeriodeController::class, 'store']);
        Route::put('/periodes/{periode}',    [PeriodeController::class, 'update']);
        Route::delete('/periodes/{periode}', [PeriodeController::class, 'destroy']);

        // Matières — écriture seulement
        Route::post('/matieres',             [MatiereController::class, 'store']);
        Route::put('/matieres/{matiere}',    [MatiereController::class, 'update']);
        Route::delete('/matieres/{matiere}', [MatiereController::class, 'destroy']);

        // Assigner matière à filière
        Route::post('/filieres/{filiere}/matieres',          [FiliereController::class, 'ajouterMatiere']);
        Route::put('/filieres/{filiere}/matieres/{matiere}', [FiliereController::class, 'modifierCoefficient']);

        // Assigner / voir / retirer professeurs d'une matière
        Route::get('/matieres/{matiere}/professeurs',         [MatiereController::class, 'professeurs']);
        Route::post('/matieres/{matiere}/professeurs',        [MatiereController::class, 'assignerProfesseur']);
        Route::delete('/matieres/{matiere}/professeurs/{id}', [MatiereController::class, 'retirerProfesseur']);

        // Conduites
        Route::apiResource('/conduites', ConduiteController::class);

        // Bulletins périodiques
        Route::get('/bulletins',                                     [BulletinController::class, 'index']);
        Route::post('/bulletins/calculer/{classeId}/{periodeId}',    [BulletinController::class, 'calculerMoyennes']);
        Route::get('/bulletins/classe/{classeId}/{periodeId}/pdf',   [BulletinController::class, 'genererPdfClasse']);
        Route::get('/bulletins/classe/{classeId}/{periodeId}/excel', [BulletinController::class, 'genererExcelClasse']);
        Route::get('/bulletins/{bulletinId}/pdf',                    [BulletinController::class, 'genererPdf']);

        // Bulletins annuels
        Route::get('/bulletins-annuels',                                      [BulletinAnnuelController::class, 'index']);
        Route::post('/bulletins-annuels/calculer/{classeId}/{anneeScolaire}', [BulletinAnnuelController::class, 'calculerMoyenneAnnuelle']);
    });

    /*
    |--------------------------------------------------------------------------
    | Secrétaire — POST/PUT/DELETE uniquement (les GET sont dans le groupe partagé)
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:secretaire')->group(function () {

        // Filières — écriture seulement
        Route::post('/filieres',             [FiliereController::class, 'store']);
        Route::put('/filieres/{filiere}',    [FiliereController::class, 'update']);
        Route::delete('/filieres/{filiere}', [FiliereController::class, 'destroy']);

        // Classes — écriture seulement
        Route::post('/classes',              [ClasseController::class, 'store']);
        Route::put('/classes/{classe}',      [ClasseController::class, 'update']);
        Route::delete('/classes/{classe}',   [ClasseController::class, 'destroy']);

        // Etudiants — écriture seulement
        Route::post('/etudiants',              [UserController::class, 'store']);
        Route::put('/etudiants/{etudiant}',    [UserController::class, 'update']);
        Route::delete('/etudiants/{etudiant}', [UserController::class, 'destroy']);

        // Examens
        Route::apiResource('/examens', ExamenController::class);

        // Salles
        Route::apiResource('/salles', SalleController::class);

        // Convocations
        Route::get('/convocations',                                          [ConvocationController::class, 'index']);
        Route::post('/convocations/attribuer/{examenId}',                    [ConvocationController::class, 'attribuerAutomatiquement']);
        Route::post('/convocations/envoyer-emails/{examenId}',               [ConvocationController::class, 'envoyerEmails']);
        Route::get('/convocations/{examenId}/liste/pdf',                     [ConvocationController::class, 'telechargerListePdf']);
        Route::get('/convocations/{examenId}/liste/excel',                   [ConvocationController::class, 'telechargerListeExcel']);
        Route::get('/convocations/{examenId}/liste/filiere/{filiereId}/pdf', [ConvocationController::class, 'telechargerListeParFilierePdf']);
        Route::get('/convocations/{examenId}/liste/salle/{salleId}/pdf',     [ConvocationController::class, 'telechargerListeParSallePdf']);

        // Résultats examens
        Route::get('/resultats-examens',                     [ResultatExamenController::class, 'index']);
        Route::get('/resultats-examens/{id}',                [ResultatExamenController::class, 'show']);
        Route::post('/resultats-examens/publier/{examenId}', [ResultatExamenController::class, 'publier']);
    });

    /*
    |--------------------------------------------------------------------------
    | Professeur — notes et calcul moyennes
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:professeur')->group(function () {

        Route::get('/mes-classes', [UserController::class, 'mesClasses']);

        // Tableau de notes
        Route::get('/notes/tableau',           [NoteController::class, 'tableau']);
        Route::get('/notes/moyennes',          [NoteController::class, 'moyennes']);
        Route::post('/notes/enregistrer',      [NoteController::class, 'enregistrer']);
        Route::delete('/notes/session',        [NoteController::class, 'supprimerSession']);
        Route::post('/notes/calculer-moyenne', [NoteController::class, 'calculerMoyenne']);

        // Notes CRUD
        Route::get('/notes',           [NoteController::class, 'index']);
        Route::post('/notes',          [NoteController::class, 'store']);
        Route::put('/notes/{note}',    [NoteController::class, 'update']);
        Route::delete('/notes/{note}', [NoteController::class, 'destroy']);

        // Exports
        Route::get('/notes/classe/{classeId}/matiere/{matiereId}/periode/{periodeId}/pdf',   [NoteController::class, 'telechargerPdf']);
        Route::get('/notes/classe/{classeId}/matiere/{matiereId}/periode/{periodeId}/excel', [NoteController::class, 'telechargerExcel']);
    });

    /*
    |--------------------------------------------------------------------------
    | Etudiant — consultation uniquement
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:etudiant')->group(function () {
        
        Route::get('/mes-notes',               [NoteController::class, 'mesNotes']);
        Route::get('/mes-moyennes/{periodeId}',[MoyenneMatiereController::class, 'mesMoyennes']);
        Route::get('/mon-bulletin/{periodeId}',    [BulletinController::class, 'monBulletin']);
        Route::get('/mon-bulletin/{periodeId}/pdf',[BulletinController::class, 'telechargerPdf']);
        Route::get('/mon-bulletin-annuel',         [BulletinAnnuelController::class, 'monBulletinAnnuel']);
        Route::get('/mes-resultats',               [ResultatExamenController::class, 'mesResultats']);
    });

});
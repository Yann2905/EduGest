<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <style>
        /* Style général de l'email */
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 600px;
            margin: 30px auto;
            background-color: #ffffff;
            border-radius: 8px;
            padding: 30px;
        }
        .header {
            background-color: #2563eb;
            color: white;
            padding: 20px;
            border-radius: 8px 8px 0 0;
            text-align: center;
        }
        .content {
            padding: 20px;
            color: #333333;
        }
        .identifiants {
            background-color: #f0f4ff;
            border-left: 4px solid #2563eb;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
        }
        .identifiants p {
            margin: 8px 0;
            font-size: 16px;
        }
        .identifiants strong {
            color: #2563eb;
        }
        .warning {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
            color: #856404;
        }
        .footer {
            text-align: center;
            color: #999999;
            font-size: 12px;
            margin-top: 30px;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- En-tête de l'email -->
        <div class="header">
            <h1>EduGest</h1>
            <p>Plateforme de Gestion Scolaire</p>
        </div>

        <div class="content">
            <p>Bonjour <strong>{{ $etudiant->prenom }} {{ $etudiant->nom }}</strong>,</p>

            <p>
                Votre compte étudiant a été créé avec succès sur la plateforme EduGest.
                Voici vos identifiants de connexion :
            </p>

            <!-- Bloc des identifiants -->
            <div class="identifiants">
                <p><strong>Matricule :</strong> {{ $etudiant->matricule }}</p>
                <p><strong>Mot de passe :</strong> {{ $motDePasse }}</p>
                <p><strong>Lien de connexion :</strong> {{ config('app.url') }}</p>
            </div>

            <!-- Avertissement sur le changement de mot de passe -->
            <div class="warning">
                <strong>Important :</strong> Pour des raisons de securite vous devez
                changer votre mot de passe des votre premiere connexion.
                Vous serez automatiquement redirige vers la page de changement de mot de passe.
            </div>

            <p>
                Apres avoir change votre mot de passe vous pourrez acceder a votre
                tableau de bord pour consulter vos notes et vos resultats.
            </p>

            <p>Bonne continuation dans vos etudes !</p>
        </div>

        <!-- Pied de page -->
        <div class="footer">
            <p>Cet email a ete envoye automatiquement par EduGest.</p>
            <p>Merci de ne pas repondre a cet email.</p>
        </div>
    </div>
</body>
</html>
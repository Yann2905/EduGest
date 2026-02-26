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
        .infos {
            background-color: #f0f4ff;
            border-left: 4px solid #2563eb;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
        }
        .infos p {
            margin: 8px 0;
            font-size: 16px;
        }
        .infos strong {
            color: #2563eb;
        }
        .numero_table {
            background-color: #2563eb;
            color: white;
            text-align: center;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            font-size: 28px;
            font-weight: bold;
            letter-spacing: 4px;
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
            <p>Convocation aux Examens</p>
        </div>

        <div class="content">
            <p>
                Bonjour <strong>{{ $convocation->etudiant->prenom }}
                {{ $convocation->etudiant->nom }}</strong>,
            </p>

            <p>
                Vous etes convoque a l'examen suivant. Veuillez prendre note
                de vos informations de composition :
            </p>

            <!-- Numéro de table mis en évidence -->
            <div class="numero_table">
                {{ $convocation->numero_table }}
            </div>

            <!-- Informations de la convocation -->
            <div class="infos">
                <p>
                    <strong>Examen :</strong>
                    {{ $convocation->examen->nom }}
                </p>
                <p>
                    <strong>Salle :</strong>
                    {{ $convocation->salle->nom }}
                    @if($convocation->salle->localisation)
                        — {{ $convocation->salle->localisation }}
                    @endif
                </p>
                <p>
                    <strong>Date de debut :</strong>
                    {{ $convocation->examen->date_debut->format('d/m/Y') }}
                </p>
                <p>
                    <strong>Date de fin :</strong>
                    {{ $convocation->examen->date_fin->format('d/m/Y') }}
                </p>
            </div>

            <!-- Avertissement important -->
            <div class="warning">
                <strong>Important :</strong> Veuillez vous presenter
                30 minutes avant le debut des epreuves muni de votre
                carte d etudiant et de cette convocation.
                Tout retard pourra entrainer votre exclusion de la salle.
            </div>

            <p>Bon courage pour vos examens !</p>
        </div>

        <!-- Pied de page -->
        <div class="footer">
            <p>Cet email a ete envoye automatiquement par EduGest.</p>
            <p>Merci de ne pas repondre a cet email.</p>
        </div>
    </div>
</body>
</html>
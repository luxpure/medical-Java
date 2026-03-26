<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Vérification de votre compte</title>
</head>
<body style="font-family: Arial, sans-serif; background-color:#f8f9fa; margin:0; padding:0;">
    <table align="center" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px; margin:auto; background:#ffffff; border-radius:8px; box-shadow:0 2px 5px rgba(0,0,0,0.1);">
        <tr>
            <td style="padding:20px; text-align:center; background:#007bff; border-top-left-radius:8px; border-top-right-radius:8px;">
                <h1 style="color:#ffffff; margin:0; font-size:24px;">Bienvenue chez Luxpure</h1>
            </td>
        </tr>
        <tr>
            <td style="padding:30px; color:#333333;">
                <p style="font-size:16px;">Bonjour <strong>{{ $user->prenom }} {{ $user->nom }}</strong>,</p>
                <p style="font-size:15px; line-height:1.6;">
                    @if($user->role === 'hotel')
                        Merci de vous être inscrit en tant qu'<strong>hôtel partenaire</strong>.  
                        Avant de pouvoir compléter les informations de votre hôtel, nous devons vérifier votre adresse email.
                    @elseif($user->role === 'agence')
                        Merci de vous être inscrit en tant qu'<strong>agence partenaire</strong>.  
                        Avant de pouvoir accéder à votre espace agence, nous devons vérifier votre adresse email.
                    @else
                        Merci de votre inscription. Veuillez vérifier votre adresse email pour activer votre compte.
                    @endif
                </p>

                <p style="text-align:center; margin:30px 0;">
                    <a href="{{ $verificationUrl }}" 
                       style="background:#007bff; color:#ffffff; padding:12px 25px; text-decoration:none; border-radius:5px; font-size:16px;">
                        Vérifier mon email
                    </a>
                </p>

                <p style="font-size:14px; color:#666;">
                    Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
                    <a href="{{ $verificationUrl }}" style="color:#007bff; word-break:break-all;">{{ $verificationUrl }}</a>
                </p>

                <p style="font-size:14px; color:#999; margin-top:30px;">
                    Cet email expirera dans <strong>60 minutes</strong>.  
                    Si vous n'avez pas créé de compte, ignorez ce message.
                </p>
            </td>
        </tr>
        <tr>
            <td style="background:#f1f1f1; text-align:center; padding:15px; border-bottom-left-radius:8px; border-bottom-right-radius:8px;">
                <p style="margin:0; font-size:12px; color:#555;">© {{ date('Y') }} Luxpure. Tous droits réservés.</p>
            </td>
        </tr>
    </table>
</body>
</html>

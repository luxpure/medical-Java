<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .button { display: inline-block; padding: 12px 24px; background-color: #1e40af; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { margin-top: 30px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <h2>Réinitialisation de mot de passe</h2>
        
        <p>Bonjour {{ $user->prenom }} {{ $user->nom }},</p>
        
        <p>Vous recevez cet email car nous avons reçu une demande de réinitialisation de mot de passe pour votre compte.</p>
        
        <a href="{{ $resetUrl }}" class="button">Réinitialiser mon mot de passe</a>
        
        <p>Ce lien expirera dans 1 heure.</p>
        
        <p>Si vous n'avez pas demandé de réinitialisation, ignorez simplement cet email.</p>
        
        <div class="footer">
            <p>Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :</p>
            <p>{{ $resetUrl }}</p>
        </div>
    </div>
</body>
</html>
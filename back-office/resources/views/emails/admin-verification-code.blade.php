{{-- resources/views/emails/admin-verification-code.blade.php --}}
<!DOCTYPE html>
<html>
<head>
    <style>
        .code { font-size: 32px; letter-spacing: 8px; font-weight: bold; color: #2563eb; }
        .warning { color: #dc2626; font-weight: bold; }
    </style>
</head>
<body>
    <h2>🔐 Vérification de sécurité Admin</h2>
    
    <p>Bonjour <strong>{{ $user->prenom }}</strong>,</p>
    
    <p>Une tentative de connexion à votre espace administrateur a été détectée.</p>
    
    <p>Votre code de vérification est :</p>
    
    <div class="code">{{ $code }}</div>
    
    <p class="warning">⏰ Ce code expirera dans {{ $expiration }} minutes</p>
    
    <p>Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet email 
       et contacter immédiatement l'équipe technique.</p>
    
    <hr>
    <p><small>Équipe HotelConnect</small></p>
</body>
</html>
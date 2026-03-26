<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: sans-serif; line-height: 1.6; color: #333; }
        .container { width: 90%; max-width: 600px; margin: 20px auto; border: 1px solid #eee; padding: 20px; }
        .header { background: #f8f9fa; padding: 10px; border-bottom: 3px solid #007bff; text-align: center; }
        .section { margin: 20px 0; }
        .label { font-weight: bold; color: #555; }
        .content-box { background: #f4f4f4; padding: 15px; border-radius: 5px; margin-top: 10px; }
        .footer { font-size: 12px; color: #888; text-align: center; margin-top: 30px; }
        .badge { padding: 4px 8px; border-radius: 3px; font-size: 12px; background: #007bff; color: white; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>Nouveau Message de Contact</h2>
            <p>Hôtel : <strong>{{ $contactMessage->hotel->nom }}</strong></p>
        </div>

        <div class="section">
            <p><span class="label">Expéditeur :</span> {{ $contactMessage->nom }} ({{ $contactMessage->email }})</p>
            <p><span class="label">Téléphone :</span> {{ $contactMessage->telephone ?? 'Non renseigné' }}</p>
            <p><span class="label">Type de demande :</span> <span class="badge">{{ strtoupper($contactMessage->type_demande) }}</span></p>
        </div>

        @if($contactMessage->date_arrivee)
        <div class="section" style="background: #fff3cd; padding: 10px;">
            <strong>Détails séjour :</strong><br>
            Du : {{ $contactMessage->date_arrivee->format('d/m/Y') }} 
            Au : {{ $contactMessage->date_depart ? $contactMessage->date_depart->format('d/m/Y') : 'Non défini' }}<br>
            Pers : {{ $contactMessage->nombre_personnes ?? 'N/A' }}
        </div>
        @endif

        <div class="section">
            <span class="label">Message :</span>
            <div class="content-box">
                {!! nl2br(e($contactMessage->message)) !!}
            </div>
        </div>

        <div class="footer">
            Cet email a été envoyé via le moteur de réservation de votre site web.<br>
            IP : {{ $contactMessage->ip_address }}
        </div>
    </div>
</body>
</html>
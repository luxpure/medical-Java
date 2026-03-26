<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; margin: 20px 0; border-left: 4px solid #667eea; border-radius: 5px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; color: #777; font-size: 12px; margin-top: 30px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>{{ $daysBeforeCheckIn === 1 ? '🎉 C\'est demain !' : '🔔 Votre séjour approche' }}</h1>
            <p>{{ $reservation->chambre->hotel->nom }}</p>
        </div>

        <div class="content">
            <p>Bonjour {{ $reservation->client->prenom }},</p>

            @if($daysBeforeCheckIn === 3)
                <p>Nous sommes ravis de vous accueillir dans <strong>3 jours</strong> ! Voici les détails de votre réservation :</p>
            @elseif($daysBeforeCheckIn === 2)
                <p>Votre séjour chez nous commence <strong>après-demain</strong>. Nous avons hâte de vous accueillir !</p>
            @else
                <p>🎊 <strong>C'est demain !</strong> Votre chambre est prête et notre équipe vous attend avec impatience.</p>
            @endif

            <div class="info-box">
                <h3>📋 Détails de votre réservation</h3>
                <p><strong>Référence :</strong> {{ $reservation->reference }}</p>
                <p><strong>Check-in :</strong> {{ $reservation->date_debut->format('d/m/Y') }} à partir de {{ $reservation->chambre->hotel->check_in_time ?? '14:00' }}</p>
                <p><strong>Check-out :</strong> {{ $reservation->date_fin->format('d/m/Y') }} avant {{ $reservation->chambre->hotel->check_out_time ?? '12:00' }}</p>
                <p><strong>Chambre :</strong> {{ $reservation->chambre->numero_chambre }} ({{ $reservation->chambre->typeChambre->nom ?? 'Standard' }})</p>
                <p><strong>Nombre de nuits :</strong> {{ $reservation->nombre_nuits }}</p>
            </div>

            @if($daysBeforeCheckIn === 1)
                <div class="info-box" style="border-left-color: #f59e0b;">
                    <h3>✅ À ne pas oublier</h3>
                    <ul>
                        <li>Vos pièces d'identité</li>
                        <li>Votre confirmation de réservation</li>
                        <li>Prévoyez d'arriver après {{ $reservation->chambre->hotel->check_in_time ?? '14h00' }}</li>
                    </ul>
                </div>
            @endif

            <div class="info-box">
                <h3>📍 Adresse</h3>
                <p>{{ $reservation->chambre->hotel->adresse }}<br>
                {{ $reservation->chambre->hotel->ville }}, {{ $reservation->chambre->hotel->pays }}</p>
                <p><strong>Téléphone :</strong> {{ $reservation->chambre->hotel->telephone }}</p>
            </div>

            <p>À très bientôt,<br>
            <strong>L'équipe {{ $reservation->chambre->hotel->nom }}</strong></p>
        </div>

        <div class="footer">
            <p>Cet email a été envoyé automatiquement. Merci de ne pas y répondre.</p>
            <p>Pour toute question, contactez-nous au {{ $reservation->chambre->hotel->telephone }}</p>
        </div>
    </div>
</body>
</html>
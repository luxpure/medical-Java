<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; }
        h1 { color: #333; }
        .highlight { font-weight: bold; }
    </style>
</head>
<body>
    <p>Bonjour {{ $facture->reservation->client ?? 'client' }},</p>

    @if($type === 'confirmation')
        <p>Votre réservation a été confirmée. Veuillez trouver ci-joint la facture <span class="highlight">{{ $facture->numero_facture ?? $facture->facture_id }}</span> relative à votre réservation.</p>
    @elseif($type === 'checkout')
        <p>Vous avez effectué le check-out. Veuillez trouver ci-joint la facture finale <span class="highlight">{{ $facture->numero_facture ?? $facture->facture_id }}</span> de votre séjour.</p>
    @else
        <p>Veuillez trouver ci-joint votre facture <span class="highlight">{{ $facture->numero_facture ?? $facture->facture_id }}</span>.</p>
    @endif

    <p>Montant : <span class="highlight">{{ number_format($facture->montant_total ?? 0, 2, ',', ' ') }} €</span></p>

    <p>Merci et à bientôt,</p>
    <p>{{ optional($facture->reservation->chambre->hotel)->nom ?? 'Notre hôtel' }}</p>
</body>
</html>

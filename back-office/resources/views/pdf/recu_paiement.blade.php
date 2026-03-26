<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Reçu de Paiement</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            color: #333;
            margin: 0;
            padding: 0;
        }
        .container {
            width: 100%;
            padding: 20px;
            box-sizing: border-box;
        }
        header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid #4CAF50;
            padding-bottom: 10px;
            margin-bottom: 20px;
        }
        header h1 {
            font-size: 24px;
            color: #4CAF50;
        }
        .company-info, .client-info {
            font-size: 12px;
            margin-bottom: 5px;
        }
        .invoice-details {
            margin-bottom: 20px;
        }
        .invoice-details th, .invoice-details td {
            text-align: left;
            padding: 8px;
            border-bottom: 1px solid #ddd;
        }
        .invoice-details th {
            background-color: #f2f2f2;
        }
        .total {
            text-align: right;
            font-size: 16px;
            margin-top: 10px;
            font-weight: bold;
        }
        footer {
            margin-top: 30px;
            font-size: 10px;
            text-align: center;
            color: #777;
            border-top: 1px solid #ddd;
            padding-top: 10px;
        }
        .status {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 5px;
            color: white;
            font-weight: bold;
            font-size: 12px;
        }
        .reussi { background-color: #4CAF50; }
        .echoue { background-color: #F44336; }
        .rembourse { background-color: #FF9800; }
        .en_attente { background-color: #9E9E9E; }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
      <header>
        <div>
            <h1>Reçu de Paiement</h1>
            <div class="company-info">
                <strong>{{ $paiement->facture->reservation->chambre->hotel->nom ?? 'Nom hôtel' }}</strong><br>
                {{ $paiement->facture->reservation->chambre->hotel->adresse ?? 'Adresse non définie' }}<br>
                {{ $paiement->facture->reservation->chambre->hotel->ville ?? '' }}<br>
                Tel: {{ $paiement->facture->reservation->chambre->hotel->telephone ?? '—' }}
            </div>
        </div>
        <div>
            <strong>Date :</strong> {{ date('d/m/Y', strtotime($paiement->created_at)) }}<br>
            <strong>Réf. Paiement :</strong> {{ $paiement->transaction_ref ?? '—' }}<br>
            <span class="status {{ $paiement->statut }}">{{ ucfirst($paiement->statut) }}</span>
        </div>
     </header>

        <!-- Client Info -->
        <div class="client-info">
            <strong>Client :</strong> {{ $paiement->facture->reservation->client->nom_complet }}<br>
            <strong>Chambre :</strong> {{ $paiement->facture->reservation->chambre->numero_chambre }}<br>
            <strong>Type Chambre :</strong> {{ $paiement->facture->reservation->chambre->typeChambre->nom }}
        </div>

        <!-- Paiement Details -->
        <table class="invoice-details" width="100%" cellspacing="0" cellpadding="0">
            <thead>
                <tr>
                    <th>Description</th>
                    <th>Montant (DH)</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Montant de la facture : </td>
                    <td>{{ $paiement->facture->montant_total ?? 0 }} DH</td>
                </tr>
                <tr>
                    <td>Montant payé :</td>
                    <td>{{ $paiement->montant }} DH</td>
                </tr>
            </tbody>
        </table>

        <div class="total">
            Total payé : {{ $paiement->montant }} DH
        </div>

        <!-- Footer -->
        <footer>
            Merci pour votre paiement. <br>
            Ce document fait office de reçu officiel.
        </footer>
    </div>
</body>
</html>

<!-- resources/views/pdf/facture-agence.blade.php -->

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Facture {{ $facture->numero_facture }}</title>
    <style>
        @page { margin: 100px 50px 80px 50px; }
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            color: #333;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #667eea;
        }
        .header h1 {
            color: #667eea;
            font-size: 28px;
            margin: 0;
        }
        .header .company-info {
            margin-top: 10px;
            font-size: 11px;
            color: #666;
        }
        .invoice-info {
            margin: 30px 0;
            display: table;
            width: 100%;
        }
        .invoice-info > div {
            display: table-cell;
            width: 50%;
            vertical-align: top;
        }
        .info-box {
            background-color: #f7fafc;
            padding: 15px;
            border-radius: 5px;
        }
        .info-box h3 {
            margin: 0 0 10px 0;
            font-size: 14px;
            color: #667eea;
        }
        .info-box p {
            margin: 5px 0;
            line-height: 1.6;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 30px 0;
        }
        table th {
            background-color: #667eea;
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: 600;
        }
        table td {
            padding: 10px 12px;
            border-bottom: 1px solid #e2e8f0;
        }
        table tr:last-child td {
            border-bottom: none;
        }
        table tr:nth-child(even) {
            background-color: #f7fafc;
        }
        .text-right { text-align: right; }
        .totals {
            margin-top: 30px;
            float: right;
            width: 50%;
        }
        .totals table { margin: 0; }
        .totals table td { padding: 8px 12px; }
        .total-row {
            background-color: #667eea !important;
            color: white;
            font-weight: bold;
            font-size: 16px;
        }
        .commission-box {
            margin-top: 30px;
            padding: 15px;
            background-color: #fffbeb;
            border: 1px solid #fbbf24;
            border-radius: 5px;
        }
        .commission-box h4 {
            color: #92400e;
            margin-bottom: 10px;
        }
        .footer {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            text-align: center;
            font-size: 10px;
            color: #666;
            padding: 20px;
            border-top: 1px solid #e2e8f0;
        }
        .badge {
            display: inline-block;
            padding: 5px 10px;
            border-radius: 3px;
            font-size: 11px;
            font-weight: bold;
        }
        .badge-success {
            background-color: #d4edda;
            color: #155724;
        }
    </style>
</head>
<body>
    <!-- Header -->
    <div class="header">
        <h1>FACTURE AGENCE</h1>
        <div class="company-info">
            {{ config('app.name') }}<br>
            {{ $facture->agence->adresse ?? 'Adresse de l\'agence' }}<br>
            Téléphone: {{ $facture->agence->telephone ?? '+212 5XX XX XX XX' }} | 
            Email: {{ $facture->agence->email ?? 'contact@agence.com' }}
        </div>
    </div>

    <!-- Invoice Info -->
    <div class="invoice-info">
        <div style="padding-right: 15px;">
            <div class="info-box">
                <h3>FACTURÉ À</h3>
                <p>
                    <strong>{{ $client->prenom }} {{ $client->nom }}</strong><br>
                    {{ $client->email }}<br>
                    {{ $client->telephone }}<br>
                    @if($client->CNI)
                    {{ $client->type_document }}: {{ $client->CNI }}
                    @endif
                </p>
            </div>
        </div>
        <div style="padding-left: 15px;">
            <div class="info-box">
                <h3>DÉTAILS FACTURE</h3>
                <p>
                    <strong>N° Facture:</strong> {{ $facture->numero_facture }}<br>
                    <strong>Date:</strong> {{ \Carbon\Carbon::parse($facture->date_facture)->format('d/m/Y') }}<br>
                    <strong>Réservation:</strong> {{ $reservation->reference }}<br>
                    <strong>Statut:</strong> <span class="badge badge-success">{{ strtoupper($facture->statut) }}</span>
                </p>
            </div>
        </div>
    </div>

    <!-- Séjour Details -->
    <h3 style="margin-top: 30px; color: #667eea;">Détails du Séjour</h3>
    <table>
        <tr>
            <td><strong>Hôtel:</strong></td>
            <td>{{ $hotel->nom }}</td>
        </tr>
        <tr>
            <td><strong>Type de chambre:</strong></td>
            <td>{{ $chambre->type_chambre }}</td>
        </tr>
        <tr>
            <td><strong>Période:</strong></td>
            <td>
                Du {{ \Carbon\Carbon::parse($reservation->date_debut)->format('d/m/Y') }}
                au {{ \Carbon\Carbon::parse($reservation->date_fin)->format('d/m/Y') }}
                ({{ $reservation->nombre_nuits }} nuit(s))
            </td>
        </tr>
        <tr>
            <td><strong>Personnes:</strong></td>
            <td>{{ $reservation->nombre_personnes }} personne(s)</td>
        </tr>
    </table>

    <!-- Items -->
    <h3 style="color: #667eea;">Détail de la Facturation</h3>
    <table>
        <thead>
            <tr>
                <th>Description</th>
                <th class="text-right">Quantité</th>
                <th class="text-right">Prix Unitaire</th>
                <th class="text-right">Total HT</th>
            </tr>
        </thead>
        <tbody>
            <!-- Hébergement -->
            <tr>
                <td>
                    <strong>Hébergement</strong><br>
                    {{ $chambre->type_chambre }}
                </td>
                <td class="text-right">{{ $reservation->nombre_nuits }}</td>
                <td class="text-right">{{ number_format($reservation->prix_nuitee_ht, 2) }} MAD</td>
                <td class="text-right">{{ number_format($reservation->prix_nuitee_ht * $reservation->nombre_nuits, 2) }} MAD</td>
            </tr>

            <!-- Services -->
            @if($services && $services->count() > 0)
                @foreach($services as $service)
                <tr>
                    <td>
                        <strong>{{ $service->service->nom ?? 'Service' }}</strong><br>
                        <small style="color: #666;">Service additionnel</small>
                    </td>
                    <td class="text-right">{{ $service->quantity }}</td>
                    <td class="text-right">{{ number_format($service->unit_price, 2) }} MAD</td>
                    <td class="text-right">{{ number_format($service->total_price, 2) }} MAD</td>
                </tr>
                @endforeach
            @endif
        </tbody>
    </table>

    <!-- Totals -->
    <div class="totals">
        <table>
            <tr>
                <td><strong>Sous-total HT:</strong></td>
                <td class="text-right">{{ number_format($facture->montant_ht, 2) }} MAD</td>
            </tr>
            <tr>
                <td>TVA ({{ $facture->taux_tva }}%):</td>
                <td class="text-right">{{ number_format($facture->montant_tva, 2) }} MAD</td>
            </tr>
            @if($facture->montant_taxe_sejour > 0)
            <tr>
                <td>Taxe de séjour:</td>
                <td class="text-right">{{ number_format($facture->montant_taxe_sejour, 2) }} MAD</td>
            </tr>
            @endif
            @if($facture->montant_frais_service > 0)
            <tr>
                <td>Frais de service:</td>
                <td class="text-right">{{ number_format($facture->montant_frais_service, 2) }} MAD</td>
            </tr>
            @endif
            <tr class="total-row">
                <td><strong>TOTAL TTC:</strong></td>
                <td class="text-right"><strong>{{ number_format($facture->montant_total, 2) }} MAD</strong></td>
            </tr>
        </table>
    </div>

    <div style="clear: both; margin-top: 50px; padding: 20px; background-color: #ecfdf5; border: 1px solid #10b981; border-radius: 5px;">
        <p style="margin: 0; text-align: center; color: #065f46;">
            <strong>✓ Facture payée</strong><br>
            Paiement effectué le {{ \Carbon\Carbon::parse($reservation->date_confirmation)->format('d/m/Y à H:i') }}<br>
            Transaction: {{ $reservation->stripe_payment_intent_id }}
        </p>
    </div>

    <!-- Commissions (Info Agence) -->
    <div class="commission-box">
        <h4>💼 Informations Commissions</h4>
        <table style="margin: 0;">
            <tr>
                <td style="border: none;">Commission Plateforme ({{ $facture->taux_commission_plateforme }}%):</td>
                <td class="text-right" style="border: none;">{{ number_format($reservation->montant_commission_plateforme, 2) }} MAD</td>
            </tr>
            <tr>
                <td style="border: none;">Commission Agence ({{ $facture->taux_commission_agence }}%):</td>
                <td class="text-right" style="border: none;">{{ number_format($facture->montant_commission_agence, 2) }} MAD</td>
            </tr>
            <tr>
                <td style="border: none;"><strong>Reversement Hôtel:</strong></td>
                <td class="text-right" style="border: none;"><strong>{{ number_format($facture->montant_reversé, 2) }} MAD</strong></td>
            </tr>
        </table>
    </div>

    <!-- Footer -->
    <div class="footer">
        <p>
            {{ config('app.name') }} - Tous droits réservés © {{ date('Y') }}<br>
            Facture générée le {{ \Carbon\Carbon::now()->format('d/m/Y à H:i') }}
        </p>
    </div>
</body>
</html>
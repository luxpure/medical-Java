<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Facture {{ $facture->numero_facture }}</title>

    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 13px;
            color: #333;
        }

        .container {
            width: 100%;
            padding: 25px;
        }

        .header {
            margin-bottom: 30px;
        }

        .logo {
            font-size: 22px;
            font-weight: bold;
            color: #1e40af;
            margin-bottom: 5px;
        }

        .facture-info {
            text-align: right;
            float: right;
        }

        .section {
            margin-bottom: 25px;
            clear: both;
        }

        .section-title {
            font-weight: bold;
            margin-bottom: 8px;
            color: #1f2937;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }

        th, td {
            padding: 10px;
            border: 1px solid #e5e7eb;
        }

        th {
            background: #f3f4f6;
            text-align: left;
        }

        .text-right {
            text-align: right;
        }

        .totals td {
            font-weight: bold;
        }

        .footer {
            margin-top: 40px;
            font-size: 11px;
            color: #6b7280;
            text-align: center;
        }

        .badge {
            padding: 5px 10px;
            background: #dcfce7;
            color: #166534;
            font-size: 12px;
            border-radius: 4px;
            display: inline-block;
        }
    </style>
</head>

<body>
<div class="container">

    {{-- HEADER --}}
    <div class="header">
        <div style="float: left;">
            <div class="logo">{{ $facture->reservation->chambre->hotel->nom }}</div>
            <div>{{ $facture->reservation->chambre->hotel->adresse }}</div>
            <div>{{ $facture->reservation->chambre->hotel->ville }}, {{ $facture->reservation->chambre->hotel->pays }}</div>
        </div>

        <div class="facture-info">
            <div><strong>FACTURE</strong></div>
            <div>N° {{ $facture->numero_facture }}</div>
            <div>Date : {{ $facture->created_at->format('d/m/Y') }}</div>
            <div class="badge">{{ $facture->statut === 'payée' ? 'Payée' : 'En attente' }}</div>
        </div>
    </div>

    {{-- CLIENT --}}
    <div class="section">
        <div class="section-title">Facturé à</div>
        <div>{{ $facture->reservation->client->prenom }} {{ $facture->reservation->client->nom }}</div>
        <div>Email : {{ $facture->reservation->client->email }}</div>
        <div>Téléphone : {{ $facture->reservation->client->telephone }}</div>
        <div>Pays : {{ $facture->reservation->client->pays }}</div>
    </div>

    {{-- RESERVATION --}}
    <div class="section">
        <div class="section-title">Détails de la réservation</div>
        <table>
            <tr>
                <th>Référence</th>
                <td>{{ $facture->reservation->reference }}</td>
            </tr>
            <tr>
                <th>Chambre</th>
                <td>{{ $facture->reservation->chambre->typeChambre->nom ?? 'Standard' }} - N° {{ $facture->reservation->chambre->numero_chambre }}</td>
            </tr>
            <tr>
                <th>Check-in</th>
                <td>{{ \Carbon\Carbon::parse($facture->reservation->date_debut)->format('d/m/Y') }}</td>
            </tr>
            <tr>
                <th>Check-out</th>
                <td>{{ \Carbon\Carbon::parse($facture->reservation->date_fin)->format('d/m/Y') }}</td>
            </tr>
            <tr>
                <th>Nombre de nuits</th>
                <td>{{ \Carbon\Carbon::parse($facture->reservation->date_debut)->diffInDays(\Carbon\Carbon::parse($facture->reservation->date_fin)) }}</td>
            </tr>
        </table>
    </div>

    {{-- SERVICES --}}
    <div class="section">
        <div class="section-title">Détail de la facture</div>

        <table>
            <thead>
            <tr>
                <th>Description</th>
                <th class="text-right">Quantité</th>
                <th class="text-right">Prix unitaire</th>
                <th class="text-right">Total</th>
            </tr>
            </thead>

            <tbody>
            <tr>
                <td>Hébergement - {{ $facture->reservation->chambre->typeChambre->nom ?? 'Standard' }}</td>
                <td class="text-right">{{ \Carbon\Carbon::parse($facture->reservation->date_debut)->diffInDays(\Carbon\Carbon::parse($facture->reservation->date_fin)) }}</td>
                <td class="text-right">{{ number_format($facture->reservation->chambre->prix_nuitee, 2) }} MAD</td>
                <td class="text-right">{{ number_format($facture->montant_ht, 2) }} MAD</td>
            </tr>

            @if($facture->reservation->services && $facture->reservation->services->count() > 0)
                @foreach($facture->reservation->services as $service)
                    <tr>
                        <td>{{ $service->service->nom }}</td>
                        <td class="text-right">{{ $service->quantite }}</td>
                        <td class="text-right">{{ number_format($service->prix_unitaire, 2) }} MAD</td>
                        <td class="text-right">{{ number_format($service->prix_total, 2) }} MAD</td>
                    </tr>
                @endforeach
            @endif
            </tbody>

            <tfoot class="totals">
            <tr>
                <td colspan="3" class="text-right">Total HT</td>
                <td class="text-right">{{ number_format($facture->montant_ht, 2) }} MAD</td>
            </tr>
            <tr>
                <td colspan="3" class="text-right">TVA ({{ ($facture->taux_tva * 100) }}%)</td>
                <td class="text-right">{{ number_format($facture->montant_tva, 2) }} MAD</td>
            </tr>
            @if(isset($facture->montant_taxe_sejour) && $facture->montant_taxe_sejour > 0)
            <tr>
                <td colspan="3" class="text-right">Taxe de séjour</td>
                <td class="text-right">{{ number_format($facture->montant_taxe_sejour, 2) }} MAD</td>
            </tr>
            @endif
            <tr style="background: #f3f4f6;">
                <td colspan="3" class="text-right"><strong>Total TTC</strong></td>
                <td class="text-right"><strong>{{ number_format($facture->montant_total, 2) }} MAD</strong></td>
            </tr>
            </tfoot>
        </table>
    </div>

    {{-- PAIEMENT --}}
    @if($facture->paiements && $facture->paiements->count() > 0)
    <div class="section">
        <div class="section-title">Paiement</div>
        <table>
            <tr>
                <th>Méthode</th>
                <td>Carte bancaire (Stripe)</td>
            </tr>
            <tr>
                <th>Date</th>
                <td>{{ $facture->paiements->first()->date_paiement->format('d/m/Y à H:i') }}</td>
            </tr>
            <tr>
                <th>Statut</th>
                <td><span class="badge">Payé</span></td>
            </tr>
        </table>
    </div>
    @endif

    {{-- FOOTER --}}
    <div class="footer">
        <p>Facture générée automatiquement — Merci pour votre confiance</p>
        <p>{{ $facture->reservation->chambre->hotel->nom }} - {{ $facture->reservation->chambre->hotel->ville }}</p>
    </div>

</div>
</body>
</html>
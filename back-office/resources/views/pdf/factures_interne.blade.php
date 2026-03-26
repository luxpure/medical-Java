<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Facture {{ $facture->numero_facture }}</title>
    <style>
        @page { margin: 1cm; }
        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            font-size: 10pt;
            color: #1a1a1a;
            line-height: 1.4;
            margin: 0;
        }
        /* Utilitaires */
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .font-bold { font-weight: bold; }
        .uppercase { text-transform: uppercase; }

        /* Structure */
        .header { width: 100%; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 30px; }
        
        /* Colonnes En-tête */
        .header-table { width: 100%; border-collapse: collapse; }
        .header-logo { width: 50%; vertical-align: top; }
        .header-hotel { width: 50%; vertical-align: top; text-align: right; font-size: 9pt; }
        .hotel-name { font-size: 14pt; font-weight: bold; margin-bottom: 5px; }

        /* Titre Facture */
        .invoice-banner { margin-bottom: 30px; }
        .invoice-title { font-size: 18pt; font-weight: bold; border-bottom: 1px solid #eee; padding-bottom: 5px; }
        
        /* Infos Client & Réservation */
        .info-table { width: 100%; margin-bottom: 40px; border-collapse: collapse; }
        .info-box { width: 50%; vertical-align: top; }
        .info-title { font-size: 9pt; font-weight: bold; color: #555; margin-bottom: 5px; text-transform: uppercase; }

        /* Tableau Articles */
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        .items-table th { 
            background-color: #f2f2f2; 
            border-top: 1px solid #000; 
            border-bottom: 1px solid #000; 
            padding: 8px; 
            font-size: 9pt;
            text-align: left;
        }
        .items-table td { padding: 10px 8px; border-bottom: 1px solid #eee; }
        .category-row { background-color: #fafafa; font-weight: bold; font-size: 9pt; }

        /* Totaux */
        .totals-container { width: 100%; margin-top: 20px; }
        .totals-table { width: 45%; float: right; border-collapse: collapse; }
        .totals-table td { padding: 5px 8px; }
        .grand-total { border-top: 2px solid #000; font-weight: bold; font-size: 12pt; background-color: #f9f9f9; }

        /* Status Stamp */
        .status-badge {
            position: absolute;
            top: 150px;
            right: 50px;
            border: 4px solid #000;
            padding: 10px 20px;
            font-size: 24pt;
            font-weight: bold;
            transform: rotate(-15deg);
            opacity: 0.15;
            z-index: -1;
        }

        /* Historique Paiements */
        .payments-section { width: 50%; margin-top: 20px; font-size: 9pt; border: 1px solid #eee; padding: 10px; }

        .footer { 
            position: fixed; 
            bottom: 0; 
            width: 100%; 
            border-top: 1px solid #eee; 
            padding-top: 10px; 
            font-size: 8pt; 
            text-align: center; 
            color: #777; 
        }
    </style>
</head>
<body>

    @php
        $statusLabel = match($facture->statut) {
            'payée' => 'PAYÉE',
            'impayée' => 'À PAYER',
            'annulée' => 'ANNULÉE',
            'partiellement_payée' => 'PARTIEL',
            default => strtoupper($facture->statut)
        };
    @endphp

    <div class="status-badge">{{ $statusLabel }}</div>

    <div class="header">
        <table class="header-table">
            <tr>
                <td class="header-logo">
                    @if($hotel && $hotel->logo)
                        <img src="{{ public_path('storage/' . $hotel->logo) }}" style="max-height: 80px;">
                    @else
                        <div class="hotel-name">{{ $hotel->nom }}</div>
                    @endif
                </td>
                <td class="header-hotel text-right">
                    <div class="hotel-name">{{ $hotel->nom }}</div>
                    {{ $hotel->adresse }}<br>
                    {{ $hotel->ville }}, {{ $hotel->pays }}<br>
                    Tél: {{ $hotel->telephone }}<br>
                    ICE: {{ $hotel->ice }}
                </td>
            </tr>
        </table>
    </div>

    <div class="invoice-banner">
        <div class="invoice-title">FACTURE N° {{ $facture->numero_facture }}</div>
        <div style="font-size: 10pt; margin-top: 5px;">
            Date d'émission : <strong>{{ \Carbon\Carbon::parse($facture->date_facture)->format('d/m/Y') }}</strong>
        </div>
    </div>

    <table class="info-table">
        <tr>
            <td class="info-box">
                <div class="info-title">Facturé à</div>
                <div class="font-bold">{{ $client->prenom }} {{ $client->nom }}</div>
                <div>{{ $client->email }}</div>
                <div>{{ $client->telephone }}</div>
                @if($client->pays)<div>{{ $client->pays }}</div>@endif
            </td>
            <td class="info-box">
                <div class="info-title">Détails du séjour</div>
                <div><strong>Référence :</strong> {{ $reservation->reference }}</div>
                <div><strong>Chambre :</strong> {{ $chambre->numero_chambre }} ({{ $chambre->typeChambre->nom ?? '' }})</div>
                <div><strong>Période :</strong> Du {{ \Carbon\Carbon::parse($reservation->date_debut)->format('d/m/Y') }} au {{ \Carbon\Carbon::parse($reservation->date_fin)->format('d/m/Y') }}</div>
            </td>
        </tr>
    </table>

    <table class="items-table">
        <thead>
            <tr>
                <th style="width: 50%;">Description</th>
                <th style="text-align: center; width: 10%;">Qté</th>
                <th style="text-align: right; width: 20%;">P.U HT</th>
                <th style="text-align: right; width: 20%;">Total HT</th>
            </tr>
        </thead>
        <tbody>
            <tr class="category-row"><td colspan="4">HÉBERGEMENT</td></tr>
            @php
                $nuits = \Carbon\Carbon::parse($reservation->date_debut)->diffInDays(\Carbon\Carbon::parse($reservation->date_fin)) ?: 1;
                // Calcul du prix HT par nuit basé sur le montant_ht total de la facture
                $prixNuitHT = ($facture->montant_ht ?? 0) / $nuits;
            @endphp
            <tr>
                <td>Séjour Chambre {{ $chambre->numero_chambre }} ({{ $nuits }} nuit(s))</td>
                <td class="text-center">{{ $nuits }}</td>
                <td class="text-right">{{ number_format($prixNuitHT, 2, ',', ' ') }}</td>
                <td class="text-right">{{ number_format($facture->montant_ht, 2, ',', ' ') }}</td>
            </tr>

            @if($services && $services->count() > 0)
                <tr class="category-row"><td colspan="4">SERVICES & CONSOMMATIONS</td></tr>
                @foreach($services as $service)
                <tr>
                    <td>{{ $service->service->name ?? $service->description }}</td>
                    <td class="text-center">{{ $service->quantity ?? 1 }}</td>
                    <td class="text-right">{{ number_format($service->unit_price, 2, ',', ' ') }}</td>
                    <td class="text-right">{{ number_format($service->total_price, 2, ',', ' ') }}</td>
                </tr>
                @endforeach
            @endif

            @if($extras && $extras->count() > 0)
                <tr class="category-row"><td colspan="4">EXTRAS</td></tr>
                @foreach($extras as $extra)
                <tr>
                    <td>{{ $extra->description }}</td>
                    <td class="text-center">1</td>
                    <td class="text-right">{{ number_format($extra->montant, 2, ',', ' ') }}</td>
                    <td class="text-right">{{ number_format($extra->montant, 2, ',', ' ') }}</td>
                </tr>
                @endforeach
            @endif
        </tbody>
    </table>

    <div class="totals-container">
        <div style="width: 50%; float: left;">
            @if($paiements && $paiements->count() > 0)
                <div class="info-title">Historique des règlements</div>
                <table style="width: 100%; font-size: 8pt; border-collapse: collapse;">
                    @foreach($paiements as $paiement)
                    <tr>
                        <td style="padding: 2px 0;">{{ \Carbon\Carbon::parse($paiement->date_paiement)->format('d/m/Y') }} ({{ $paiement->methode }})</td>
                        <td class="text-right" style="padding: 2px 0;">{{ number_format($paiement->montant, 2, ',', ' ') }} MAD</td>
                    </tr>
                    @endforeach
                </table>
            @endif
        </div>

        <table class="totals-table">
            <tr>
                <td>Total HT</td>
                <td class="text-right">{{ number_format($facture->montant_ht, 2, ',', ' ') }} MAD</td>
            </tr>
            @if($facture->montant_tva > 0)
            <tr>
                <td>TVA ({{ number_format(($facture->taux_tva ?? 0.10) * 100, 0) }}%)</td>
                <td class="text-right">{{ number_format($facture->montant_tva, 2, ',', ' ') }} MAD</td>
            </tr>
            @endif
            @if($facture->montant_taxe_sejour > 0)
            <tr>
                <td>Taxe de séjour</td>
                <td class="text-right">{{ number_format($facture->montant_taxe_sejour, 2, ',', ' ') }} MAD</td>
            </tr>
            @endif
            @if($facture->montant_commission > 0)
            <tr style="color: #b91c1c;">
                <td>Commission Agence (-)</td>
                <td class="text-right">-{{ number_format($facture->montant_commission, 2, ',', ' ') }} MAD</td>
            </tr>
            @endif
            <tr class="grand-total">
                <td>TOTAL TTC</td>
                <td class="text-right">{{ number_format($facture->montant_total, 2, ',', ' ') }} MAD</td>
            </tr>
            <tr>
                <td style="font-size: 9pt;">Déjà payé</td>
                <td class="text-right" style="font-size: 9pt; color: green;">{{ number_format($facture->montant_paye, 2, ',', ' ') }} MAD</td>
            </tr>
            <tr>
                <td class="font-bold">Reste à payer</td>
                <td class="text-right font-bold" style="color: #b91c1c;">{{ number_format($facture->montant_restant, 2, ',', ' ') }} MAD</td>
            </tr>
        </table>
        <div style="clear: both;"></div>
    </div>

    @if($facture->notes)
    <div style="margin-top: 40px; font-size: 9pt;">
        <div class="info-title">Notes</div>
        <p style="font-style: italic;">{{ $facture->notes }}</p>
    </div>
    @endif

    <div class="footer">
        <p>{{ $hotel->nom }} — {{ $hotel->adresse }}, {{ $hotel->ville }} — ICE: {{ $hotel->ice }}</p>
        <p>Document généré électroniquement le {{ now()->format('d/m/Y H:i') }}</p>
    </div>

</body>
</html>
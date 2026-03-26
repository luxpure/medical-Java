<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Facture Service {{ $facture->numero_facture }}</title>
    <style>
        @page { margin: 1cm; }
        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            font-size: 10pt;
            color: #1a1a1a;
            line-height: 1.4;
            margin: 0;
        }
        .text-right  { text-align: right; }
        .text-center { text-align: center; }
        .font-bold   { font-weight: bold; }

        /* Header */
        .header { width: 100%; border-bottom: 2px solid #1d4ed8; padding-bottom: 20px; margin-bottom: 30px; }
        .header-table { width: 100%; border-collapse: collapse; }
        .hotel-name { font-size: 14pt; font-weight: bold; margin-bottom: 5px; }

        /* Bannière titre */
        .invoice-banner {
            background-color: #1d4ed8;
            color: white;
            padding: 12px 20px;
            margin-bottom: 30px;
            border-radius: 4px;
        }
        .invoice-title { font-size: 16pt; font-weight: bold; }
        .invoice-subtitle { font-size: 9pt; opacity: 0.85; margin-top: 3px; }

        /* Info boxes */
        .info-table { width: 100%; margin-bottom: 30px; border-collapse: collapse; }
        .info-box { width: 50%; vertical-align: top; padding-right: 20px; }
        .info-title {
            font-size: 8pt;
            font-weight: bold;
            color: #1d4ed8;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 6px;
            border-bottom: 1px solid #dbeafe;
            padding-bottom: 3px;
        }

        /* Service card */
        .service-card {
            background-color: #f0f9ff;
            border: 1px solid #bae6fd;
            border-left: 4px solid #1d4ed8;
            border-radius: 4px;
            padding: 15px;
            margin-bottom: 25px;
        }
        .service-card-title { font-size: 13pt; font-weight: bold; color: #1e3a8a; margin-bottom: 8px; }

        /* Tableau */
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 25px; }
        .items-table th {
            background-color: #1d4ed8;
            color: white;
            padding: 8px 10px;
            font-size: 9pt;
            text-align: left;
        }
        .items-table td { padding: 10px; border-bottom: 1px solid #e5e7eb; font-size: 9.5pt; }
        .items-table tr:last-child td { border-bottom: none; }

        /* Totaux */
        .totals-table { width: 45%; float: right; border-collapse: collapse; font-size: 10pt; }
        .totals-table td { padding: 5px 10px; }
        .grand-total {
            background-color: #1d4ed8;
            color: white;
            font-weight: bold;
            font-size: 12pt;
        }

        /* Status stamp */
        .status-badge {
            position: absolute;
            top: 150px;
            right: 50px;
            border: 4px solid #1d4ed8;
            padding: 10px 20px;
            font-size: 22pt;
            font-weight: bold;
            transform: rotate(-15deg);
            opacity: 0.12;
            color: #1d4ed8;
        }

        /* Paiements */
        .payments-box {
            width: 50%;
            float: left;
            font-size: 8.5pt;
            background-color: #f9fafb;
            border: 1px solid #e5e7eb;
            padding: 10px;
            border-radius: 4px;
        }
        .payments-box .info-title { color: #059669; border-color: #d1fae5; }

        /* Footer */
        .footer {
            position: fixed;
            bottom: 0;
            width: 100%;
            border-top: 1px solid #e5e7eb;
            padding-top: 8px;
            font-size: 8pt;
            text-align: center;
            color: #6b7280;
        }
    </style>
</head>
<body>

@php
    $detail      = $facture->detail_tarification ?? [];
    $serviceName = $detail['service_name'] ?? 'Service';
    $serviceDate = !empty($detail['service_date'])
        ? \Carbon\Carbon::parse($detail['service_date'])->format('d/m/Y')
        : null;
    $serviceTime = $detail['service_time'] ?? null;
    $quantity    = $detail['quantity'] ?? 1;
    $unitPrice   = $detail['unit_price'] ?? 0;
    $discount    = $detail['discount_amount'] ?? 0;
    $finalPrice  = $detail['final_price'] ?? $facture->montant_total;
    $clientName  = $detail['client_name'] ?? ($client ? "{$client->prenom} {$client->nom}" : 'Client');
    $clientType  = $detail['client_type'] ?? 'walk_in';

    $statusLabel = match($facture->statut) {
        'payée'               => 'PAYÉE',
        'impayée'             => 'À PAYER',
        'annulée'             => 'ANNULÉE',
        'partiellement_payée' => 'PARTIEL',
        default               => strtoupper($facture->statut)
    };
@endphp

<div class="status-badge">{{ $statusLabel }}</div>

{{-- ===== HEADER ===== --}}
<div class="header">
    <table class="header-table">
        <tr>
            <td style="width: 50%; vertical-align: top;">
                @if($hotel && $hotel->logo)
                    <img src="{{ public_path('storage/' . $hotel->logo) }}" style="max-height: 70px;">
                @else
                    <div class="hotel-name">{{ $hotel->nom ?? 'Hôtel' }}</div>
                @endif
            </td>
            <td style="width: 50%; vertical-align: top; text-align: right; font-size: 9pt;">
                <div class="hotel-name">{{ $hotel->nom ?? '' }}</div>
                {{ $hotel->adresse ?? '' }}<br>
                {{ $hotel->ville ?? '' }}, {{ $hotel->pays ?? '' }}<br>
                Tél: {{ $hotel->telephone ?? '' }}<br>
                ICE: {{ $hotel->ice ?? '' }}
            </td>
        </tr>
    </table>
</div>

{{-- ===== BANNIÈRE TITRE ===== --}}
<div class="invoice-banner">
    <div class="invoice-title">FACTURE DE SERVICE</div>
    <div class="invoice-subtitle">
        N° {{ $facture->numero_facture }}
        &nbsp;|&nbsp;
        Émise le {{ \Carbon\Carbon::parse($facture->date_facture)->format('d/m/Y') }}
    </div>
</div>

{{-- ===== INFOS CLIENT & SERVICE ===== --}}
<table class="info-table">
    <tr>
        {{-- Client --}}
        <td class="info-box">
            <div class="info-title">Facturé à</div>
            <div class="font-bold" style="font-size: 11pt;">{{ $clientName }}</div>
            @if(isset($client) && $client)
                <div>{{ $client->email }}</div>
                <div>{{ $client->telephone }}</div>
                @if($client->pays)<div>{{ $client->pays }}</div>@endif
            @elseif(!empty($detail['client_email']) || !empty($detail['client_phone']))
                @if(!empty($detail['client_email']))<div>{{ $detail['client_email'] }}</div>@endif
                @if(!empty($detail['client_phone']))<div>{{ $detail['client_phone'] }}</div>@endif
            @endif
            @if($clientType === 'guest' && isset($reservation) && $reservation)
                <div style="margin-top: 5px; font-size: 8.5pt; color: #4b5563;">
                    Réservation : <strong>{{ $reservation->reference }}</strong>
                </div>
            @endif
        </td>
        {{-- Infos paiement --}}
        <td class="info-box" style="text-align: right;">
            <div class="info-title" style="text-align: right;">Informations</div>
            <div><strong>N° Facture :</strong> {{ $facture->numero_facture }}</div>
            <div><strong>Date :</strong> {{ \Carbon\Carbon::parse($facture->date_facture)->format('d/m/Y') }}</div>
            <div><strong>Monnaie :</strong> {{ $facture->currency ?? 'MAD' }}</div>
            <div style="margin-top: 8px;">
                <span style="
                    background-color: {{ $facture->statut === 'payée' ? '#d1fae5' : '#fef3c7' }};
                    color: {{ $facture->statut === 'payée' ? '#065f46' : '#92400e' }};
                    padding: 3px 10px;
                    border-radius: 20px;
                    font-weight: bold;
                    font-size: 9pt;
                ">
                    {{ $statusLabel }}
                </span>
            </div>
        </td>
    </tr>
</table>

{{-- ===== CARTE SERVICE ===== --}}
<div class="service-card">
    <div class="service-card-title">{{ $serviceName }}</div>
    <table style="width: 100%; font-size: 9pt; border-collapse: collapse;">
        <tr>
            @if($serviceDate)
            <td style="padding: 2px 10px 2px 0;">
                📅 <strong>Date :</strong> {{ $serviceDate }}
                @if($serviceTime) à {{ $serviceTime }} @endif
            </td>
            @endif
            <td style="padding: 2px 10px 2px 0;">
                👥 <strong>Quantité :</strong> {{ $quantity }} personne(s)
            </td>
            <td style="padding: 2px 0;">
                💰 <strong>Prix unitaire :</strong> {{ number_format($unitPrice, 2, ',', ' ') }} MAD
            </td>
        </tr>
    </table>
</div>

{{-- ===== TABLEAU DÉTAIL ===== --}}
<table class="items-table">
    <thead>
        <tr>
            <th style="width: 45%;">Description</th>
            <th style="text-align: center; width: 10%;">Qté</th>
            <th style="text-align: right; width: 20%;">P.U HT</th>
            <th style="text-align: right; width: 15%;">Remise</th>
            <th style="text-align: right; width: 20%;">Total TTC</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>
                <strong>{{ $serviceName }}</strong>
                @if($serviceDate)
                    <br><small style="color: #6b7280;">
                        {{ $serviceDate }}{{ $serviceTime ? ' à ' . $serviceTime : '' }}
                    </small>
                @endif
            </td>
            <td class="text-center">{{ $quantity }}</td>
            <td class="text-right">{{ number_format($unitPrice, 2, ',', ' ') }} MAD</td>
            <td class="text-right">
                @if($discount > 0)
                    <span style="color: #dc2626;">
                        -{{ number_format($discount, 2, ',', ' ') }} MAD
                    </span>
                @else
                    —
                @endif
            </td>
            <td class="text-right font-bold">{{ number_format($finalPrice, 2, ',', ' ') }} MAD</td>
        </tr>
    </tbody>
</table>

{{-- ===== TOTAUX + PAIEMENTS ===== --}}
<div style="width: 100%; overflow: hidden; margin-top: 10px;">

    {{-- Historique paiements --}}
    @if($paiements && $paiements->count() > 0)
    <div class="payments-box">
        <div class="info-title">Règlements effectués</div>
        <table style="width: 100%; border-collapse: collapse;">
            @foreach($paiements as $paiement)
            <tr>
                <td style="padding: 3px 0; color: #374151;">
                    {{ \Carbon\Carbon::parse($paiement->date_paiement)->format('d/m/Y') }}
                    <span style="color: #6b7280;">({{ ucfirst($paiement->methode) }})</span>
                    @if($paiement->transaction_ref)
                        <br><small style="color: #9ca3af;">Réf: {{ $paiement->transaction_ref }}</small>
                    @endif
                </td>
                <td class="text-right" style="padding: 3px 0; font-weight: bold; color: #065f46;">
                    {{ number_format($paiement->montant, 2, ',', ' ') }} MAD
                </td>
            </tr>
            @endforeach
        </table>
    </div>
    @endif

    {{-- Totaux --}}
    <table class="totals-table">
        <tr>
            <td style="color: #6b7280;">Sous-total HT</td>
            <td class="text-right">{{ number_format($facture->montant_ht, 2, ',', ' ') }} MAD</td>
        </tr>
        @if($facture->montant_tva > 0)
        <tr>
            <td style="color: #6b7280;">
                TVA ({{ number_format($facture->taux_tva, 0) }}%)
            </td>
            <td class="text-right">{{ number_format($facture->montant_tva, 2, ',', ' ') }} MAD</td>
        </tr>
        @endif
        @if($discount > 0)
        <tr>
            <td style="color: #dc2626;">Remise</td>
            <td class="text-right" style="color: #dc2626;">
                -{{ number_format($discount, 2, ',', ' ') }} MAD
            </td>
        </tr>
        @endif
        <tr class="grand-total">
            <td style="padding: 8px 10px;">TOTAL TTC</td>
            <td class="text-right" style="padding: 8px 10px;">
                {{ number_format($facture->montant_total, 2, ',', ' ') }} MAD
            </td>
        </tr>
        <tr>
            <td style="color: #059669; padding: 4px 10px;">Déjà payé</td>
            <td class="text-right" style="color: #059669; padding: 4px 10px;">
                -{{ number_format($facture->montant_paye, 2, ',', ' ') }} MAD
            </td>
        </tr>
        <tr style="font-weight: bold; background-color: #fef2f2;">
            <td style="color: #dc2626; padding: 6px 10px;">Reste à payer</td>
            <td class="text-right" style="color: #dc2626; padding: 6px 10px;">
                {{ number_format($facture->montant_restant, 2, ',', ' ') }} MAD
            </td>
        </tr>
    </table>

    <div style="clear: both;"></div>
</div>

{{-- ===== NOTES ===== --}}
@if($facture->notes)
<div style="margin-top: 40px; font-size: 9pt; border-top: 1px solid #e5e7eb; padding-top: 10px;">
    <div class="info-title">Notes</div>
    <p style="font-style: italic; color: #4b5563;">{{ $facture->notes }}</p>
</div>
@endif

{{-- ===== FOOTER ===== --}}
<div class="footer">
    <p>{{ $hotel->nom ?? '' }} — {{ $hotel->adresse ?? '' }}, {{ $hotel->ville ?? '' }}
       @if($hotel->ice ?? null) — ICE: {{ $hotel->ice }} @endif
    </p>
    <p>Document généré électroniquement le {{ now()->format('d/m/Y H:i') }}</p>
</div>

</body>
</html>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rapport Hôtel</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; color: #333; margin: 15px; }
        .header { text-align: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #2c5282; }
        h1 { color: #2c5282; margin: 5px 0; }
        h3 { color: #1a3a5f; margin: 15px 0 10px 0; }
        .card { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 5px; background: #fafafa; }
        .stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin: 10px 0; }
        .stat-item { display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px dotted #eee; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 11px; }
        th { background: #2c5282; color: white; padding: 8px; text-align: left; }
        td { padding: 6px; border-bottom: 1px solid #ddd; }
        .footer { margin-top: 25px; text-align: center; font-size: 10px; color: #666; padding-top: 15px; border-top: 1px solid #ddd; }
        .highlight { background: #fff3cd; padding: 10px; border-radius: 4px; margin: 10px 0; }
        .trend-up { color: #059669; }
        .trend-down { color: #dc2626; }
    </style>
</head>
<body>

    <div class="header">
        <h1>{{ $hotel->nom ?? 'Nom de l\'Hôtel' }}</h1>
        <h3>Rapport de Gestion</h3>
        <p><strong>Période :</strong> {{ $periode['start'] }} → {{ $periode['end'] }}</p>
        <p><strong>Comparaison :</strong> {{ $periode['previous_start'] }} → {{ $periode['previous_end'] }}</p>
    </div>

    <div class="card">
        <h3>📋 Informations de l'hôtel</h3>
        <p><strong>Adresse :</strong> {{ $hotel->adresse ?? 'Non spécifiée' }}</p>
        <p><strong>Téléphone :</strong> {{ $hotel->telephone ?? '---' }}</p>
        <p><strong>Email :</strong> {{ $hotel->email ?? '---' }}</p>
    </div>

    <div class="card">
        <h3>📊 Performances Principales</h3>
        <div class="stats-grid">
            <div class="stat-item">
                <span>Total Chambres :</span>
                <strong>{{ $stats['totalRooms'] ?? 0 }}</strong>
            </div>
            <div class="stat-item">
                <span>Total Réservations :</span>
                <strong>
                    {{ $stats['totalReservations']['value'] ?? 0 }}
                    @if(isset($stats['totalReservations']['previous']))
                        @php
                            $current = $stats['totalReservations']['value'] ?? 0;
                            $previous = $stats['totalReservations']['previous'] ?? 0;
                            $change = $previous != 0 ? (($current - $previous) / $previous) * 100 : 0;
                        @endphp
                        <span class="{{ $change >= 0 ? 'trend-up' : 'trend-down' }}">
                            ({{ $change >= 0 ? '+' : '' }}{{ number_format($change, 1) }}%)
                        </span>
                    @endif
                </strong>
            </div>
            <div class="stat-item">
                <span>Taux d'Occupation :</span>
                <strong>
                    {{ $stats['occupancyRate']['value'] ?? 0 }}%
                    @if(isset($stats['occupancyRate']['previous']))
                        @php
                            $current = $stats['occupancyRate']['value'] ?? 0;
                            $previous = $stats['occupancyRate']['previous'] ?? 0;
                            $change = $previous != 0 ? (($current - $previous) / $previous) * 100 : 0;
                        @endphp
                        <span class="{{ $change >= 0 ? 'trend-up' : 'trend-down' }}">
                            ({{ $change >= 0 ? '+' : '' }}{{ number_format($change, 1) }}%)
                        </span>
                    @endif
                </strong>
            </div>
            <div class="stat-item">
                <span>Revenus Total :</span>
                <strong>
                    {{ number_format($stats['totalRevenue']['value'] ?? 0, 2) }} DH
                    @if(isset($stats['totalRevenue']['previous']))
                        @php
                            $current = $stats['totalRevenue']['value'] ?? 0;
                            $previous = $stats['totalRevenue']['previous'] ?? 0;
                            $change = $previous != 0 ? (($current - $previous) / $previous) * 100 : 0;
                        @endphp
                        <span class="{{ $change >= 0 ? 'trend-up' : 'trend-down' }}">
                            ({{ $change >= 0 ? '+' : '' }}{{ number_format($change, 1) }}%)
                        </span>
                    @endif
                </strong>
            </div>
        </div>
        
        <div class="highlight">
            <strong>Indicateurs Clés :</strong>
            <div class="stats-grid">
                <div class="stat-item">
                    <span>Chambres Disponibles :</span>
                    <strong>
                        {{ $stats['availableRooms']['value'] ?? 0 }}
                        @if(isset($stats['availableRooms']['previous']))
                            @php
                                $current = $stats['availableRooms']['value'] ?? 0;
                                $previous = $stats['availableRooms']['previous'] ?? 0;
                                $change = $previous != 0 ? (($current - $previous) / $previous) * 100 : 0;
                            @endphp
                            <span class="{{ $change >= 0 ? 'trend-up' : 'trend-down' }}">
                                ({{ $change >= 0 ? '+' : '' }}{{ number_format($change, 1) }}%)
                            </span>
                        @endif
                    </strong>
                </div>
                <div class="stat-item">
                    <span>Tarif Moyen (ADR) :</span>
                    <strong>
                        {{ number_format($stats['avgReservation']['value'] ?? 0, 2) }} DH
                        @if(isset($stats['avgReservation']['previous']))
                            @php
                                $current = $stats['avgReservation']['value'] ?? 0;
                                $previous = $stats['avgReservation']['previous'] ?? 0;
                                $change = $previous != 0 ? (($current - $previous) / $previous) * 100 : 0;
                            @endphp
                            <span class="{{ $change >= 0 ? 'trend-up' : 'trend-down' }}">
                                ({{ $change >= 0 ? '+' : '' }}{{ number_format($change, 1) }}%)
                            </span>
                        @endif
                    </strong>
                </div>
                <div class="stat-item">
                    <span>RevPAR :</span>
                    <strong>
                        {{ number_format($stats['revpar']['value'] ?? 0, 2) }} DH
                        @if(isset($stats['revpar']['previous']))
                            @php
                                $current = $stats['revpar']['value'] ?? 0;
                                $previous = $stats['revpar']['previous'] ?? 0;
                                $change = $previous != 0 ? (($current - $previous) / $previous) * 100 : 0;
                            @endphp
                            <span class="{{ $change >= 0 ? 'trend-up' : 'trend-down' }}">
                                ({{ $change >= 0 ? '+' : '' }}{{ number_format($change, 1) }}%)
                            </span>
                        @endif
                    </strong>
                </div>
                <div class="stat-item">
                    <span>Taux Annulation :</span>
                    <strong>
                        {{ $stats['cancellationRate']['value'] ?? 0 }}%
                        @if(isset($stats['cancellationRate']['previous']))
                            @php
                                $current = $stats['cancellationRate']['value'] ?? 0;
                                $previous = $stats['cancellationRate']['previous'] ?? 0;
                                $change = $previous != 0 ? (($current - $previous) / $previous) * 100 : 0;
                            @endphp
                            <span class="{{ $change <= 0 ? 'trend-up' : 'trend-down' }}">
                                ({{ $change >= 0 ? '+' : '' }}{{ number_format($change, 1) }}%)
                            </span>
                        @endif
                    </strong>
                </div>
            </div>
        </div>
    </div>

    <div class="card">
        <h3>📈 État des Réservations</h3>
        <div class="stats-grid">
            <div class="stat-item">
                <span>Confirmées :</span>
                <strong>{{ $stats['confirmed'] ?? 0 }}</strong>
            </div>
            <div class="stat-item">
                <span>Check-in :</span>
                <strong>{{ $stats['checkedIn'] ?? 0 }}</strong>
            </div>
            <div class="stat-item">
                <span>Check-out :</span>
                <strong>{{ $stats['checkedOut'] ?? 0 }}</strong>
            </div>
            <div class="stat-item">
                <span>Annulées :</span>
                <strong>{{ $stats['cancelled'] ?? 0 }}</strong>
            </div>
        </div>
    </div>

    @if(isset($stats['byRoomType']) && count($stats['byRoomType']) > 0)
    <div class="card">
        <h3>🏠 Types de Chambres</h3>
        <table>
            <thead>
                <tr>
                    <th>Type</th>
                    <th>Réservations</th>
                    <th>Revenus</th>
                </tr>
            </thead>
            <tbody>
                @foreach($stats['byRoomType'] as $type => $info)
                    <tr>
                        <td>{{ $type }}</td>
                        <td>{{ $info['count'] }}</td>
                        <td>{{ number_format($info['revenue'], 2) }} DH</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    @endif

    @if(isset($stats['topClients']) && count($stats['topClients']) > 0)
    <div class="card">
        <h3>👥 Top Clients</h3>
        <table>
            <thead>
                <tr>
                    <th>Client</th>
                    <th>Réservations</th>
                    <th>Dépenses</th>
                </tr>
            </thead>
            <tbody>
                @foreach($stats['topClients'] as $client => $info)
                    <tr>
                        <td>{{ $info['client'] }}</td>
                        <td>{{ $info['count'] }}</td>
                        <td>{{ number_format($info['revenue'], 2) }} DH</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    @endif

    @if(isset($stats['paymentStats']))
    <div class="card">
        <h3>💳 Paiements</h3>
        <div class="stats-grid">
            <div class="stat-item">
                <span>Réussis :</span>
                <strong>{{ number_format($stats['paymentStats']['réussi'] ?? 0, 2) }} DH</strong>
            </div>
            <div class="stat-item">
                <span>Échoués :</span>
                <strong>{{ number_format($stats['paymentStats']['échoué'] ?? 0, 2) }} DH</strong>
            </div>
            <div class="stat-item">
                <span>En attente :</span>
                <strong>{{ number_format($stats['paymentStats']['en_attente'] ?? 0, 2) }} DH</strong>
            </div>
            <div class="stat-item">
                <span>Remboursés :</span>
                <strong>{{ number_format($stats['paymentStats']['remboursé'] ?? 0, 2) }} DH</strong>
            </div>
        </div>
        
        @if(isset($paiements) && $paiements->count() > 0)
        <table>
            <thead>
                <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Client</th>
                    <th>Montant</th>
                    <th>Statut</th>
                </tr>
            </thead>
            <tbody>
                @foreach($paiements as $i => $paiement)
                    <tr>
                        <td>{{ $i + 1 }}</td>
                        <td>{{ $paiement->date_paiement ?? '---' }}</td>
                        <td>{{ $paiement->facture->reservation->client->nom_complet ?? '---' }}</td>
                        <td>{{ number_format($paiement->montant, 2) }} DH</td>
                        <td>{{ ucfirst($paiement->statut ?? '---') }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
        @else
        <p style="text-align: center; color: #666; margin: 10px 0;">Aucun paiement pour cette période</p>
        @endif
    </div>
    @endif

    <div class="footer">
        Rapport généré le {{ now()->format('d/m/Y H:i') }}<br>
        © {{ date('Y') }} {{ $hotel->nom ?? 'Hôtel' }}
    </div>

</body>
</html>
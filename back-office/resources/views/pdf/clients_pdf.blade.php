<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Liste des Clients</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Arial', sans-serif;
        }
        
        body {
            background: white;
            padding: 15px;
            font-size: 12px;
            line-height: 1.4;
        }
        
        @page {
            size: A4;
            margin: 15mm;
        }
        
        .container {
            width: 100%;
            max-width: 210mm;
            margin: 0 auto;
        }
        
        .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #333;
        }
        
        .header h1 {
            color: #2d3748;
            font-size: 24px;
            margin-bottom: 5px;
            font-weight: bold;
        }
        
        .header p {
            color: #666;
            font-size: 14px;
        }
        
        .stats {
            display: flex;
            justify-content: space-between;
            margin-bottom: 15px;
            padding: 10px;
            background: #f8f9fa;
            border-radius: 5px;
        }
        
        .stat-card {
            text-align: center;
            flex: 1;
        }
        
        .stat-number {
            font-size: 18px;
            font-weight: bold;
            color: #2d3748;
        }
        
        .stat-label {
            color: #666;
            font-size: 11px;
            margin-top: 2px;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            page-break-inside: auto;
        }
        
        thead {
            display: table-header-group;
        }
        
        th {
            background: #2c3e50 !important;
            color: white !important;
            padding: 8px 6px;
            text-align: left;
            font-weight: bold;
            font-size: 10px;
            border: 1px solid #1a252f;
            page-break-inside: avoid;
        }
        
        tbody tr {
            page-break-inside: avoid;
            page-break-after: auto;
        }
        
        td {
            padding: 6px 5px;
            border: 1px solid #ddd;
            font-size: 10px;
            vertical-align: top;
        }
        
        tbody tr:nth-child(even) {
            background-color: #f8f9fa;
        }
        
        .email {
            color: #0066cc;
            text-decoration: none;
        }
        
        .amount {
            background: #d4edda;
            color: #155724;
            padding: 2px 5px;
            border-radius: 3px;
            font-weight: 600;
            font-size: 9px;
            display: inline-block;
        }
        
        .reservations {
            background: #d1ecf1;
            color: #0c5460;
            padding: 2px 5px;
            border-radius: 3px;
            font-weight: 600;
            font-size: 9px;
            display: inline-block;
        }
        
        .empty-message {
            text-align: center;
            padding: 30px;
            color: #666;
            font-style: italic;
        }
        
        .footer {
            text-align: center;
            margin-top: 20px;
            padding-top: 10px;
            border-top: 1px solid #ddd;
            color: #666;
            font-size: 10px;
        }
        
        /* Styles pour l'impression */
        @media print {
            body {
                padding: 0;
                background: white;
            }
            
            .header {
                margin-bottom: 15px;
            }
            
            .stats {
                margin-bottom: 10px;
            }
            
            table {
                margin-bottom: 15px;
            }
            
            .no-print {
                display: none !important;
            }
            
            /* Éviter les coupures de ligne dans les lignes du tableau */
            tr {
                page-break-inside: avoid;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- En-tête -->
        <div class="header">
            <h1>LISTE DES CLIENTS</h1>
            <p>Rapport généré le {{ date('d/m/Y à H:i') }}</p>
        </div>
        
        <!-- Statistiques -->
        <div class="stats">
            <div class="stat-card">
                <div class="stat-number">{{ count($clients) }}</div>
                <div class="stat-label">Total Clients</div>
            </div>
        </div>
        
        <!-- Tableau -->
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        @if(!empty($clients))
                            @php
                                $customTitles = [
                                    'client_id' => 'ID Client',
                                    'prenom' => 'Prénom',
                                    'nom' => 'Nom',
                                    'email' => 'Email',
                                    'telephone' => 'Téléphone',
                                    'adresse' => 'Adresse',
                                    'ville' => 'Ville',
                                    'pays' => 'Pays',
                                    'date_naissance' => 'Date Naissance',
                                    'cni' => 'CNI',
                                    'nb_reservations' => 'Nb Réservations',
                                    'total_depense' => 'Total Dépensé',
                                    'created_at' => 'Date Inscription',
                                    'updated_at' => 'Dernière Mise à Jour'
                                ];
                            @endphp
                            @foreach(array_keys($clients[0]) as $heading)
                                <th>{{ $customTitles[$heading] ?? ucfirst(str_replace('_', ' ', $heading)) }}</th>
                            @endforeach
                        @else
                            <th>Aucune donnée disponible</th>
                        @endif
                    </tr>
                </thead>
                <tbody>
                    @forelse($clients as $client)
                        <tr>
                            @foreach($client as $key => $value)
                                <td>
                                    @if($key === 'email' && !empty($value))
                                        <span class="email">{{ $value }}</span>
                                    @elseif(in_array($key, ['total_depense', 'montant_total']) && is_numeric($value))
                                        <span class="amount">{{ number_format($value, 0, ',', ' ') }} DH</span>
                                    @elseif($key === 'nb_reservations' && is_numeric($value))
                                        <span class="reservations">{{ $value }}</span>
                                    @elseif($key === 'date_naissance' && !empty($value))
                                        {{ \Carbon\Carbon::parse($value)->format('d/m/Y') }}
                                    @elseif($key === 'created_at' && !empty($value))
                                        {{ \Carbon\Carbon::parse($value)->format('d/m/Y H:i') }}
                                    @elseif(empty($value))
                                        <span style="color: #999; font-style: italic;">-</span>
                                    @else
                                        {{ $value }}
                                    @endif
                                </td>
                            @endforeach
                        </tr>
                    @empty
                        <tr>
                            <td colspan="{{ !empty($clients) ? count($clients[0] ?? []) : 1 }}" class="empty-message">
                                Aucun client trouvé dans la base de données
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
        
        <!-- Pied de page -->
        <div class="footer">
            Document généré par le système hôtelier • Page 1/1 • {{ date('d/m/Y H:i') }}
        </div>
    </div>
</body>
</html>
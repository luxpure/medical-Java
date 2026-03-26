<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Liste des Chambres</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #333; padding-bottom: 10px; }
        .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
        .subtitle { font-size: 14px; color: #666; }
        .table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        .table th { background-color: #3498db; color: white; padding: 8px; text-align: left; border: 1px solid #ddd; }
        .table td { padding: 6px; border: 1px solid #ddd; }
        .table tr:nth-child(even) { background-color: #f9f9f9; }
        .footer { margin-top: 20px; text-align: right; font-size: 10px; color: #666; }
    </style>
</head>
<body>
    <div class="header">
        <div class="title">LISTE DES CHAMBRES</div>
        @if(isset($hotel))
            <div class="subtitle">{{ $hotel->nom_hotel ?? 'Hôtel' }}</div>
        @endif
        <div class="subtitle">Exporté le : {{ $dateExport }}</div>
    </div>

    <table class="table">
        <thead>
            <tr>
                <th>NUM</th>
                <th>NUMÉRO</th>
                <th>TYPE</th>
                <th>CAPACITÉ</th>
                <th>PRIX NUITÉE</th>
                <th>SUPERFICIE</th>
                <th>STATUT</th>
                <th>DISP. EXT.</th>
                <th>ACTIVE</th>
                <th>ÉQUIPEMENTS</th>
                <th>DERNIÈRE MAJ</th>
            </tr>
        </thead>
        <tbody>
            @foreach($chambres as $chambre)
            <tr>
                <td>{{ $chambre['NUM'] }}</td>
                <td>{{ $chambre['Numéro'] }}</td>
                <td>{{ $chambre['Type'] }}</td>
                <td>{{ $chambre['Capacité'] }}</td>
                <td>{{ $chambre['Prix nuitée'] }}</td>
                <td>{{ $chambre['Superficie'] }}</td>
                <td>{{ $chambre['Statut'] }}</td>
                <td>{{ $chambre['Disponible externe'] }}</td>
                <td>{{ $chambre['Active'] }}</td>
                <td>{{ $chambre['Équipements'] }}</td>
                <td>{{ $chambre['Dernière mise à jour'] }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        Total : {{ count($chambres) }} chambre(s)
    </div>
</body>
</html>
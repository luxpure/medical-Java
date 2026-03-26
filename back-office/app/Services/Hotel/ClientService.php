<?php

namespace App\Services\Hotel;

use App\Models\Client;
use App\Exports\ClientsExport;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class ClientService
{
    protected int $hotelId;

    public function __construct(int $hotelId)
    {
        $this->hotelId = $hotelId;
    }

    /**
     * Liste des clients avec filtres par type
     * Types supportés: 'all', 'active', 'upcoming', 'loyal'
     */
    public function listClients($filters, $perPage = 5, bool $all = false)
    {
        $type = $filters['type'] ?? 'all';
        $search = $filters['search'] ?? null;
        $search = $filters['search'] ?? null;

        $query = Client::forHotel($this->hotelId);

        // Appliquer le filtre selon le type
        switch ($type) {
            case 'active':
                $query = $this->applyActiveClientsFilter($query);
                break;
                
            case 'upcoming':
                $from = $filters['from'] ?? now()->toDateString();
                $to = $filters['to'] ?? now()->addWeek()->toDateString();
                $query = $this->applyUpcomingClientsFilter($query, $from, $to);
                break;
                
            case 'loyal':
                $minReservations = $filters['min_reservations'] ?? 3;
                $query = $this->applyLoyalClientsFilter($query, $minReservations);
                break;
                
            case 'all':
            default:
                // Pas de filtre supplémentaire pour tous les clients
                break;
        }

        if ($search) {
            $query->search($search);
        }

        $sortBy = $filters['sortBy'] ?? 'nom';
        $sortDir = $filters['sortDir'] ?? 'desc';
        $query->orderBy($sortBy, $sortDir);

        if ($all) {
            return $query->get(); // 🔹 récupère **tous** les clients
        }

        return $query->paginate($perPage); // pagination normale
    }

    /**
     * Récupère les détails complets d'un client spécifique
     */
    public function getClientDetails(int $clientId)
    {
        // Charger le client avec ses réservations et chambres
        $client = Client::forHotel($this->hotelId)
            ->with(['reservations.chambre'])
            ->find($clientId);

        if (!$client) {
            throw new \Illuminate\Database\Eloquent\ModelNotFoundException(
                "Client non trouvé ou n'appartient pas à cet hôtel"
            );
        }

        // Préparer les données formatées
        $reservations = $client->reservations->map(function ($reservation) {
            return [
                'reservation_id' => $reservation->reservation_id,
                'chambre' => $reservation->chambre->numero_chambre ?? '-',
                'prix_nuitee' => $reservation->chambre->prix_nuitee ?? 0,
                'date_debut' => $reservation->date_debut,
                'date_fin' => $reservation->date_fin,
                'montant_total' => $reservation->montant_total,
                'statut' => $reservation->statut,
            ];
        });

        return [
            'client_id' => $client->client_id,
            'nom' => $client->nom,
            'prenom' => $client->prenom,
            'email' => $client->email,
            'telephone' => $client->telephone,
            'ville' => $client->ville,
            'pays' => $client->pays,
            'cni' => $client->CNI ?? '-',
            'date_naissance' => $client->date_naissance ?? '-',
            'nb_reservations' => $client->reservations->count(),
            'total_depense' => $client->reservations->sum('montant_total'),
            'reservations' => $reservations,
        ];
    }

    /**
     * Filtre pour les clients actifs (en séjour actuellement)
     */
    private function applyActiveClientsFilter($query)
    {
        $today = Carbon::today();

        return $query->whereHas('reservations', function ($q) use ($today) {
            $q->where(function ($q2) use ($today) {
                $q2->where('statut', 'check-in')
                   ->orWhere(function ($sub) use ($today) {
                       $sub->where('statut', 'confirmée')
                           ->whereDate('date_debut', '<=', $today)
                           ->whereDate('date_fin', '>=', $today);
                   });
            });
        })->with(['reservations' => function($q) use ($today) {
            $q->where(function ($q2) use ($today) {
                $q2->where('statut', 'check-in')
                   ->orWhere(function ($sub) use ($today) {
                       $sub->where('statut', 'confirmée')
                           ->whereDate('date_debut', '<=', $today)
                           ->whereDate('date_fin', '>=', $today);
                   });
            })->with('chambre');
        }]);
    }

    /**
     * Filtre pour les arrivées prochaines
     */
    private function applyUpcomingClientsFilter($query, string $from, string $to)
    {
        return $query->whereHas('reservations', function ($q) use ($from, $to) {
            $q->where('statut', 'en_attente')
              ->whereBetween('date_debut', [$from, $to]);
        })->with(['reservations' => function($q) use ($from, $to) {
            $q->whereBetween('date_debut', [$from, $to])
              ->with('chambre');
        }]);
    }

    /**
     * Filtre pour les clients fidèles
     */
    private function applyLoyalClientsFilter($query, int $minReservations = 3)
    {
        return $query->withCount('reservations')
            ->with(['reservations' => function($q) {
                $q->with('chambre');
            }])
            ->having('reservations_count', '>=', $minReservations)
            ->orderByDesc('reservations_count');
    }

    /**
     * Méthode pour récupérer les statistiques des clients
     */
    public function getClientStatistics(): array
    {
        $today = Carbon::today();
        $nextWeek = Carbon::today()->addWeek();

        return [
            'total' => Client::forHotel($this->hotelId)->count(),
            'active' => $this->getActiveClientsCount($today),
            'upcoming' => $this->getUpcomingClientsCount($today, $nextWeek),
            'loyal' => $this->getLoyalClientsCount(),
        ];
    }

    /**
     * Compte les clients actifs
     */
    private function getActiveClientsCount(Carbon $today): int
    {
        return Client::forHotel($this->hotelId)
            ->whereHas('reservations', function ($q) use ($today) {
                $q->where(function ($q2) use ($today) {
                    $q2->where('statut', 'check-in')
                       ->orWhere(function ($sub) use ($today) {
                           $sub->where('statut', 'confirmée')
                               ->whereDate('date_debut', '<=', $today)
                               ->whereDate('date_fin', '>=', $today);
                       });
                });
            })
            ->count();
    }

    /**
     * Compte les arrivées prochaines
     */
    private function getUpcomingClientsCount(Carbon $from, Carbon $to): int
    {
        return Client::forHotel($this->hotelId)
            ->whereHas('reservations', function ($q) use ($from, $to) {
                $q->where('statut', 'en_attente')
                  ->whereBetween('date_debut', [$from, $to]);
            })
            ->count();
    }

    /**
     * Compte les clients fidèles
     */
    private function getLoyalClientsCount(int $minReservations = 3): int
    {
        return Client::forHotel($this->hotelId)
            ->withCount('reservations')
            ->having('reservations_count', '>=', $minReservations)
            ->count();
    }

    public function exportClients(string $format = 'excel', array $filters = [])
    {
        $clients = $this->listClients($filters, 0, true);
        $data = $clients->values()->map(function($client, $index) {
            return [
                'NUM' => $index + 1,
                'Nom' => $client->nom,
                'Prénom' => $client->prenom,
                'CNI' => $client->CNI ?? '-',
                'Date Naissance' => $client->date_naissance ?? '-',
                'Email' => $client->email,
                'Téléphone' => $client->telephone,
                'Ville' => $client->ville,
                'Pays' => $client->pays,
            ];
        })->toArray();

        if ($format === 'pdf') {
            $pdf = Pdf::loadView('pdf.clients_pdf', ['clients' => $data]);
            return $pdf->download('clients.pdf');
        }

        // Pour Excel ou CSV
        return Excel::download(new ClientsExport($data), 'clients.' . ($format === 'csv' ? 'csv' : 'xlsx'));
    }
}
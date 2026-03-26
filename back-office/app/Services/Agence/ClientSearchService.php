<?php
// ==========================================
// 1. SERVICE - ClientSearchService.php
// ==========================================
namespace App\Services\Agence;

use App\Models\Client;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class ClientSearchService
{
    private const CACHE_TTL = 300; // 5 minutes
    
    /**
     * Recherche rapide de clients
     */
    public function quickSearch(string $term, int $agenceId, array $options = [])
    {
        if (strlen($term) < 2) {
            return [
                'success' => false,
                'message' => 'Au moins 2 caractères requis',
                'clients' => []
            ];
        }

        $cacheKey = "client_search:{$agenceId}:" . md5($term . json_encode($options));
        
        return Cache::remember($cacheKey, self::CACHE_TTL, function () use ($term, $agenceId, $options) {
            $query = Client::where('agence_id', $agenceId)
                ->search($term);


            // Tri
            $sortBy = $options['sortBy'] ?? 'recent';
            
            switch ($sortBy) {
                case 'recent':
                    $query->orderBy('derniere_reservation', 'DESC');
                    break;
                case 'reservations':
                    $query->orderBy('total_reservations', 'DESC');
                    break;
                case 'name':
                default:
                    $query->orderBy('nom')->orderBy('prenom');
                    break;
            }

            $clients = $query->limit(20)->get();

            return [
                'success' => true,
                'clients' => $clients->map(fn($c) => $this->formatClientForFrontend($c)),
                'count' => $clients->count()
            ];
        });
    }

     /**
     * Récupérer les clients récents d'une agence
     */
    public function getRecentClients(int $agenceId, int $limit = 10)
    {
        $cacheKey = "recent_clients:{$agenceId}:{$limit}";
        
        return Cache::remember($cacheKey, self::CACHE_TTL, function () use ($agenceId, $limit) {
            $clients = Client::where('agence_id', $agenceId)
                ->whereNotNull('derniere_reservation')
                ->orderBy('derniere_reservation', 'DESC')
                ->limit($limit)
                ->get();

            return [
                'success' => true,
                'clients' => $clients->map(fn($c) => $this->formatClientForFrontend($c))
            ];
        });
    }

    /**
 * Formater un client pour le frontend
 */
private function formatClientForFrontend(Client $client): array
{
    return [
        'id' => $client->client_id,
        'prenom' => $client->prenom,
        'nom' => $client->nom,
        'email' => $client->email,
        'telephone' => $client->telephone,
        'nationalite' => $client->nationalite,
        'date_naissance' => $client->date_naissance,
        'type_document' => $client->type_document,
        'numero_document' => $client->CNI,
        'adresse' => $client->adresse,
        'ville' => $client->ville,
        'pays' => $client->pays,
        'derniere_reservation' => $client->derniere_reservation,
        'totalReservations' => $client->total_reservations ?? 0,
        'loyaltyPoints' => $client->points_fidelite ?? 0,
        'status' => $client->statut
    ];
}
}
<?php

namespace App\Services\Agence;

use App\Models\Hotel;
use Carbon\Carbon;
use Illuminate\Support\Str;

class HotelFormatterService
{
    private PricingCalculatorService $pricingService;
    
    public function __construct(PricingCalculatorService $pricingService)
    {
        $this->pricingService = $pricingService;
    }
    
    /**
     * Formatage des hôtels pour la liste
     */
    public function formatHotelsList(array $hotels, array $searchData, int $totalPersonnes): array
    {
        $checkIn = Carbon::parse($searchData['check_in']);
        $checkOut = Carbon::parse($searchData['check_out']);
        $nuits = $checkIn->diffInDays($checkOut);
        
        return array_map(function ($hotel) use ($totalPersonnes, $nuits, $searchData) {
            return $this->formatHotelListItem($hotel, $totalPersonnes, $nuits, $searchData);
        }, $hotels);
    }
    
    /**
     * Formatage d'un hôtel pour la liste
     */
    private function formatHotelListItem($hotel, int $totalPersonnes, int $nuits, array $searchData): array
    {
        $prixMin = $this->getHotelMinPrice($hotel, $totalPersonnes);
        $pricing = $this->pricingService->calculateForFrontend(
            $prixMin,
            $nuits,
            $hotel->pays ?? 'MA',
            $hotel->idHotel,
            null
        );
        
        return [
            'id' => $hotel->idHotel,
            'nom' => $hotel->nom,
            'slug' => $hotel->slug,
            'adresse' => $hotel->adresse,
            'ville' => $hotel->ville,
            'pays' => $hotel->pays ?? 'MA',
            'etoiles' => $hotel->etoiles,
            'description' => $this->truncateDescription($hotel->description, 120),
            'favori' => false,
            'premium' => $hotel->is_premium == 1,
            'note' => $this->calculateHotelRating($hotel),
            'nombreAvis' => $hotel->avis_count ?? 0,
            'prixParNuit' => $prixMin,
            'prixParNuitTTC' => $pricing['prix']['total'] / $nuits,
            'commission' => $pricing['commissions']['total'] ?? ($prixMin * 0.12),
            'tarification' => $pricing,
            'imageUrl' => $hotel->images->first()->url ?? '/images/hotel-placeholder.jpg',
            'images' => $hotel->images->pluck('url')->toArray(),
            'equipements' => $hotel->equipements->pluck('nom')->toArray(),
            'politiqueAnnulation' => $hotel->delai_annulation_gratuite > 0 ? 'flexible' : 'stricte',
            'nuits' => $nuits
        ];
    }
    
    /**
     * Formatage des détails d'un hôtel
     */
    public function formatHotelDetails(
        Hotel $hotel,
        $chambres,
        array $searchParams,
        float $prixMin
    ): array {
        $checkIn = Carbon::parse($searchParams['check_in']);
        $checkOut = Carbon::parse($searchParams['check_out']);
        $nuits = $checkIn->diffInDays($checkOut);
        
        return [
            'id' => $hotel->idHotel,
            'nom' => $hotel->nom,
            'slug' => $hotel->slug,
            'adresse' => $hotel->adresse,
            'ville' => $hotel->ville,
            'pays' => $hotel->pays ?? 'MA',
            'etoiles' => $hotel->etoiles,
            'description' => $hotel->description,
            'sejour' => $this->formatStayInfo($searchParams, $checkIn, $checkOut, $nuits),
            'images' => $hotel->images->pluck('url')->toArray(),
            'equipements' => $this->formatEquipements($hotel->equipements),
            'services' => $hotel->services->pluck('nom')->toArray(),
            'chambres' => $this->formatRooms($chambres, $hotel, $searchParams),
            'prixMin' => $prixMin,
            'politiqueAnnulation' => $hotel->delai_annulation_gratuite > 0 ? 'flexible' : 'stricte',
            'contact' => $this->formatContactInfo($hotel),
            'coordonnees' => $this->formatCoordinates($hotel),
            'statistiques' => $this->formatStatistics($hotel),
            'premium' => $this->isPremium($hotel),
            'politiques' => $this->formatPolicies($hotel),
        ];
    }
    
    /**
     * Formatage des informations de séjour
     */
    private function formatStayInfo(array $searchParams, Carbon $checkIn, Carbon $checkOut, int $nuits): array
    {
        return [
            'check_in' => $checkIn->format('Y-m-d'),
            'check_out' => $checkOut->format('Y-m-d'),
            'nuits' => $nuits,
            'adults' => $searchParams['adults'] ?? 1,
            'children' => $searchParams['children'] ?? 0,
            'total_personnes' => ($searchParams['adults'] ?? 1) + ($searchParams['children'] ?? 0)
        ];
    }
    
    /**
     * Formatage des équipements avec icônes
     */
    private function formatEquipements($equipements): array
    {
        $iconMap = [
            'wifi' => 'Wifi',
            'wi-fi' => 'Wifi',
            'internet' => 'Wifi',
            'piscine' => 'Waves',
            'pool' => 'Waves',
            'parking' => 'Car',
            'spa' => 'Star',
            'salle de sport' => 'Dumbbell',
            'gym' => 'Dumbbell',
            'fitness' => 'Dumbbell',
            'restaurant' => 'Utensils',
            'climatisation' => 'Wind',
            'air conditionné' => 'Wind',
            'room service' => 'Coffee',
            'sauna' => 'Waves',
            'jacuzzi' => 'Waves',
            'plage' => 'Waves',
            'beach' => 'Waves',
            'jardin' => 'Waves',
            'garden' => 'Waves',
            'bar' => 'Coffee',
            'petit-déjeuner' => 'Coffee',
            'breakfast' => 'Coffee'
        ];

        return $equipements->map(function ($equipement) use ($iconMap) {
            $nomLower = strtolower($equipement->nom);
            $icon = 'Star';
            
            foreach ($iconMap as $key => $value) {
                if (str_contains($nomLower, $key)) {
                    $icon = $value;
                    break;
                }
            }
            
            return [
                'id' => $equipement->id,
                'nom' => $equipement->nom,
                'icon' => $icon,
                'categorie' => $equipement->categorie ?? 'essentiel'
            ];
        })->toArray();
    }
    
    /**
     * Formatage des chambres avec tarification
     */
    public function formatRooms($chambres, Hotel $hotel, array $searchParams): array
    {
        $checkIn = Carbon::parse($searchParams['check_in']);
        $checkOut = Carbon::parse($searchParams['check_out']);
        $nuits = $checkIn->diffInDays($checkOut);
        $totalPersonnes = ($searchParams['adults'] ?? 1) + ($searchParams['children'] ?? 0);
        
        return $chambres->map(function ($chambre) use ($hotel, $nuits, $checkIn, $checkOut, $totalPersonnes) {
            // Vérifier la disponibilité
            $disponible = $this->checkRoomAvailability($chambre, $checkIn, $checkOut);
            
            // Calcul de la tarification
            $pricing = $this->pricingService->calculateForFrontend(
                $chambre->prix_nuitee,
                $nuits,
                $code_pays = 'MA',
                $hotel->idHotel,
                null
            );
            return [
                'id' => $chambre->chambre_id ?? $chambre->id,
                'type' => $chambre->typeChambre->nom ?? 'Chambre ' . $chambre->numero_chambre,
                'numero' => $chambre->numero_chambre,
                'superficie' => $chambre->superficie ?? $chambre->typeChambre->superficie ?? 0,
                'capaciteMax' => $chambre->capacite,
                'lits' => $this->formatLitsDescription($chambre),
                'prixParNuit' => (float) $chambre->prix_nuitee,
                'disponible' => $disponible,
                'disponibleMessage' => $disponible ? null : 'Non disponible pour les dates sélectionnées',
                'tarification' => $pricing,
                'images' => $chambre->images?->pluck('image_path')->toArray() ?? 
                           ($hotel->images->isNotEmpty() ? [$hotel->images->first()->url] : ['']),
                'equipements' => $chambre->equipements?->pluck('nom')->toArray() ?? [],
                'description' => $chambre->description ?? $chambre->typeChambre->description ?? 'Chambre confortable',
                'politiqueAnnulation' => $hotel->delai_annulation_gratuite > 0 ? 'flexible' : 'stricte',
                'informations' => [
                    'capacite' => $chambre->capacite,
                    'superficie' => $chambre->superficie ?? $chambre->typeChambre->superficie ?? 0,
                    'vue' => $chambre->vue ?? 'Standard',
                    'etage' => $chambre->etage ?? 'Rez-de-chaussée'
                ]
            ];
        })->toArray();
    }
    
    /**
     * Vérifie la disponibilité d'une chambre
     */
    private function checkRoomAvailability($chambre, Carbon $checkIn, Carbon $checkOut): bool
    {
        if (!$checkIn || !$checkOut) {
            return true;
        }
        
        return $chambre->reservations()
            ->where(function ($q) use ($checkIn, $checkOut) {
                $q->whereBetween('date_debut', [$checkIn, $checkOut->copy()->subDay()])
                  ->orWhereBetween('date_fin', [$checkIn->copy()->addDay(), $checkOut])
                  ->orWhere(function ($overlap) use ($checkIn, $checkOut) {
                      $overlap->where('date_debut', '<=', $checkIn)
                              ->where('date_fin', '>=', $checkOut);
                  });
            })
            ->whereIn('statut', ['confirmée', 'en_attente', 'check-in'])
            ->doesntExist();
    }
    
    /**
     * Formatage des informations de contact
     */
    private function formatContactInfo(Hotel $hotel): array
    {
        return [
            'telephone' => $hotel->telephone,
            'email' => $hotel->email,
            'site' => $hotel->site_web
        ];
    }
    
    /**
     * Formatage des coordonnées GPS
     */
    private function formatCoordinates(Hotel $hotel): array
    {
        return [
            'lat' => $hotel->latitude ? (float) $hotel->latitude : 0,
            'lng' => $hotel->longitude ? (float) $hotel->longitude : 0
        ];
    }
    
    /**
     * Formatage des statistiques
     */
    private function formatStatistics(Hotel $hotel): array
    {
        return [
            'note' => $this->calculateHotelNote($hotel),
            'nombreAvis' => $this->getNombreAvis($hotel),
            'distanceCentre' => $this->calculateDistanceCentre($hotel),
            'distanceAeroport' => $this->calculateDistanceAeroport($hotel)
        ];
    }
    
    /**
     * Vérifie si l'hôtel est premium
     */
    private function isPremium(Hotel $hotel): bool
    {
        return in_array($hotel->categorie, ['superieur', 'luxe']) || $hotel->etoiles >= 4;
    }
    
    /**
     * Formatage des politiques de l'hôtel
     */
    private function formatPolicies(Hotel $hotel): array
    {
        $politiqueAnnulation = $this->getPolitiqueAnnulation($hotel);
        
        return [
            'checkin' => substr($hotel->check_in_time, 0, 5),
            'checkout' => substr($hotel->check_out_time, 0, 5),
            'annulation' => $politiqueAnnulation,
            'animaux' => $hotel->animaux_acceptes ? 
                'Animaux acceptés' . ($hotel->frais_animaux ? ' (frais: ' . $hotel->frais_animaux . ' MAD)' : '') : 
                'Les animaux de compagnie ne sont pas acceptés',
            'paiement' => $hotel->modalites_paiement,
        ];
    }
    
    /**
     * Prix minimum d'un hôtel
     */
    private function getHotelMinPrice($hotel, int $totalPersonnes): float
    {
        return $hotel->chambres
            ->filter(fn($c) => $c->capacite >= $totalPersonnes)
            ->min('prix_nuitee') ?? 0;
    }
    
    /**
     * Calcul de la note de l'hôtel
     */
    private function calculateHotelRating($hotel): float
    {
        $note = $hotel->etoiles * 0.8 
              + count($hotel->equipements) * 0.05 
              + count($hotel->services) * 0.03;
        
        return round(min(5, max(3, $note + 0.5)), 1);
    }
    
    /**
     * Description des lits
     */
    private function formatLitsDescription($chambre): string
    {
        $capacite = $chambre->capacite;
        
        return match ($capacite) {
            1 => "1 lit simple",
            2 => "1 lit double",
            3 => "1 lit double + 1 lit simple",
            4 => "2 lits doubles",
            default => "{$capacite} lits"
        };
    }
    
    /**
     * Politique d'annulation
     */
    private function getPolitiqueAnnulation($hotel): array
    {
        $delai = $hotel->delai_annulation_gratuite;
        
        if ($delai >= 168) { // 7 jours (168 heures)
            return [
                'type' => 'flexible',
                'description' => "Annulation gratuite jusqu'à " . ($delai / 24) . " jour(s) avant l'arrivée"
            ];
        } elseif ($delai >= 72) { // 3 jours (72 heures)
            return [
                'type' => 'moderee', 
                'description' => "Annulation gratuite jusqu'à " . ($delai / 24) . " jour(s) avant l'arrivée"
            ];
        } elseif ($delai > 0) {
            return [
                'type' => 'stricte',
                'description' => "Annulation gratuite jusqu'à {$delai} heure(s) avant l'arrivée"
            ];
        } else {
            return [
                'type' => 'stricte',
                'description' => 'Annulation non remboursable'
            ];
        }
    }
    
    /**
     * Tronque une description
     */
    private function truncateDescription(?string $description, int $length = 120): string
    {
        if (!$description) {
            return '';
        }
        
        $description = strip_tags($description);
        
        if (mb_strlen($description) <= $length) {
            return $description;
        }
        
        return mb_substr($description, 0, $length) . '...';
    }
    
    /**
     * Calcul de la note moyenne (à implémenter selon votre logique)
     */
    private function calculateHotelNote($hotel): float
    {
        // Implémentez le calcul de la note moyenne
        return 4.5;
    }
    
    /**
     * Comptage des avis (à implémenter selon votre logique)
     */
    private function getNombreAvis($hotel): int
    {
        // Implémentez le comptage des avis
        return $hotel->avis_count ?? 0;
    }
    
    /**
     * Calcul de la distance au centre (à implémenter selon votre logique)
     */
    private function calculateDistanceCentre($hotel): float
    {
        // Implémentez le calcul de la distance au centre
        return $hotel->distance_centre ?? 2.5;
    }
    
    /**
     * Calcul de la distance à l'aéroport (à implémenter selon votre logique)
     */
    private function calculateDistanceAeroport($hotel): float
    {
        // Implémentez le calcul de la distance à l'aéroport
        return $hotel->distance_aeroport ?? 15.0;
    }
    
    /**
     * Formatage d'une chambre pour le calcul de prix
     */
    public function formatRoomForPricing($chambre): array
    {
        return [
            'id' => $chambre->chambre_id ?? $chambre->id,
            'numero' => $chambre->numero_chambre,
            'type' => $chambre->typeChambre->nom ?? 'Chambre Standard',
            'capacite' => $chambre->capacite,
            'prix_nuitee' => $chambre->prix_nuitee
        ];
    }
    
    /**
     * Formatage d'un hôtel pour le calcul de prix
     */
    public function formatHotelForPricing($hotel): array
    {
        return [
            'id' => $hotel->idHotel,
            'nom' => $hotel->nom,
            'ville' => $hotel->ville
        ];
    }
}
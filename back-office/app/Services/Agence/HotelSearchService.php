<?php

namespace App\Services\Agence;

use App\Models\Hotel;
use App\Services\Agence\HotelFormatterService;
use App\Services\Agence\HotelFilterService;
use App\Services\Agence\PricingCalculatorService;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class HotelSearchService
{
    private HotelFilterService $filterService;
    private HotelFormatterService $formatterService;
    private PricingCalculatorService $pricingService;

    public function __construct(
        HotelFilterService $filterService,
        HotelFormatterService $formatterService,
        PricingCalculatorService $pricingService
    ) {
        $this->filterService = $filterService;
        $this->formatterService = $formatterService;
        $this->pricingService = $pricingService;
    }

    /**
     * Recherche d'hôtels avec pagination
     */
    public function searchHotels(array $searchData): array
    {
        try {
            // Validation des dates
            $this->validateSearchData($searchData);
            $totalPersonnes = ($searchData['adults'] ?? 1) + ($searchData['children'] ?? 0);
            
            // Construction de la requête
            $query = $this->buildBaseQuery($totalPersonnes);
            
            // Application des filtres
            $this->filterService->applySearchFilters($query, $searchData, $totalPersonnes);
            
            // Pagination
            $limit = min(20, $searchData['limit'] ?? 10);
            $page = $searchData['page'] ?? 1;
            
            $hotels = $query->paginate($limit, ['*'], 'page', $page);
            
            return [
                'success' => true,
                'data' => [
                    'hotels' => $this->formatterService->formatHotelsList(
                        $hotels->items(),
                        $searchData,
                        $totalPersonnes
                    ),
                    'pagination' => $this->formatPagination($hotels)
                ]
            ];
            
        } catch (\Exception $e) {
            Log::error("Erreur recherche hôtels", ['error' => $e->getMessage(), 'data' => $searchData]);
            
            return [
                'success' => false,
                'message' => 'Erreur lors de la recherche des hôtels',
                'error' => $e->getMessage(),
                'data' => []
            ];
        }
    }
    
    /**
     * Détails d'un hôtel avec chambres
     */
    public function getHotelDetails(string $hotelSlug, array $searchParams = []): array
    {
        try {
            // Validation obligatoire des dates
            if (empty($searchParams['check_in']) || empty($searchParams['check_out'])) {
                return [
                    'success' => false,
                    'message' => 'Les dates de séjour sont requises',
                    'requires_dates' => true
                ];
            }
            
            $hotel = Hotel::with([
                'images',
                'equipements',
                'services',
                'chambres.typeChambre',
                'chambres.images'
            ])->where('slug', $hotelSlug)->firstOrFail();
            
            $checkIn = Carbon::parse($searchParams['check_in']);
            $checkOut = Carbon::parse($searchParams['check_out']);
            $nuits = $checkIn->diffInDays($checkOut);
            $totalPersonnes = ($searchParams['adults'] ?? 1) + ($searchParams['children'] ?? 0);
            
            // Prix minimum pour l'hôtel
            $prixMin = $hotel->chambres
                ->filter(fn($c) => $c->capacite >= $totalPersonnes)
                ->min('prix_nuitee') ?? 0;            
            // Récupération des chambres disponibles
            $chambres = $this->filterService->getAvailableRooms($hotel, $searchParams, $totalPersonnes);
            
            return [
                'success' => true,
                'data' => $this->formatterService->formatHotelDetails(
                    $hotel,
                    $chambres,
                    $searchParams,
                    $prixMin
                )
            ];
            
        } catch (\Exception $e) {
            Log::error("Erreur détails hôtel", [
                'error' => $e->getMessage(),
                'hotelSlug' => $hotelSlug,
                'searchParams' => $searchParams
            ]);
            
            return [
                'success' => false,
                'message' => 'Hôtel introuvable',
                'data' => []
            ];
        }
    }
    
    /**
     * Calcul du prix d'une chambre spécifique
     */
    public function calculateRoomPrice(
        int $chambreId,
        string $checkIn,
        string $checkOut,
        int $adults = 1,
        int $children = 0,
        ?int $agenceId = null
    ): array {
        try {
            $chambre = \App\Models\Chambre::with('hotel')->findOrFail($chambreId);
            $hotel = $chambre->hotel;
            
            $checkInDate = Carbon::parse($checkIn);
            $checkOutDate = Carbon::parse($checkOut);
            $nuits = $checkInDate->diffInDays($checkOutDate);
            
            // Vérification de disponibilité
            if (!$this->filterService->isRoomAvailable($chambre, $checkInDate, $checkOutDate)) {
                return [
                    'success' => false,
                    'message' => 'Cette chambre n\'est pas disponible pour les dates sélectionnées'
                ];
            }
            
            // Calcul de la tarification
            $pricingResult = $this->pricingService->calculateForFrontend(
                $chambre->prix_nuitee,
                $nuits,
                $code_pays = 'MA',
                $hotel->idHotel,
                $agenceId
            );
            
            return [
                'success' => true,
                'data' => [
                    'chambre' => $this->formatterService->formatRoomForPricing($chambre),
                    'hotel' => $this->formatterService->formatHotelForPricing($hotel),
                    'sejour' => [
                        'check_in' => $checkIn,
                        'check_out' => $checkOut,
                        'nuits' => $nuits,
                        'adults' => $adults,
                        'children' => $children
                    ],
                    'tarification' => $pricingResult,
                    'disponible' => true
                ]
            ];
            
        } catch (\Exception $e) {
            Log::error("Erreur calcul prix chambre", [
                'error' => $e->getMessage(),
                'chambreId' => $chambreId,
                'dates' => compact('checkIn', 'checkOut')
            ]);
            
            return [
                'success' => false,
                'message' => 'Erreur lors du calcul du prix'
            ];
        }
    }
    
    /**
     * Validation des données de recherche
     */
    private function validateSearchData(array $searchData): void
    {
        $checkIn = Carbon::parse($searchData['check_in']);
        $checkOut = Carbon::parse($searchData['check_out']);
        
        if ($checkIn->greaterThanOrEqualTo($checkOut)) {
            throw new \Exception("La date de départ doit être après la date d'arrivée");
        }
        
        if ($checkIn->isPast()) {
            throw new \Exception("La date d'arrivée ne peut pas être dans le passé");
        }
    }
    
    /**
     * Construction de la requête de base
     */
    private function buildBaseQuery(int $totalPersonnes)
    {
        return Hotel::with([
            'equipements',
            'services',
            'images',
            'chambres' => function($query) use ($totalPersonnes) {
                $query->where('capacite', '>=', $totalPersonnes)
                      ->where('statut', 'disponible')
                      ->where('is_active', true);
            }
        ]);
    }
    
    /**
     * Formatage de la pagination
     */
    private function formatPagination($paginator): array
    {
        return [
            'current_page' => $paginator->currentPage(),
            'total_pages' => $paginator->lastPage(),
            'total_hotels' => $paginator->total(),
            'has_more' => $paginator->hasMorePages(),
            'per_page' => $paginator->perPage()
        ];
    }
}
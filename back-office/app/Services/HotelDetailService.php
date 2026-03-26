<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use App\Models\Hotel;
use App\Models\Chambre;
use App\Models\TypeChambre;
use App\Models\Avis;
use App\Models\Equipement;
use Carbon\Carbon;

class HotelDetailService
{
    /**
     * Récupérer les détails complets d'un hôtel avec ses chambres disponibles
     */
    public function getHotelDetails(string $hotelSlug, array $searchParams)
    {
        return DB::transaction(function () use ($hotelSlug, $searchParams) {
            // Récupérer l'hôtel par SLUG avec toutes les relations
            $hotel = Hotel::with([
                'equipements',
                'services',
                'images',
                'chambres.typeChambre',
                'chambres.equipements'
            ])->where('slug', $hotelSlug)->firstOrFail();

            // Récupérer l'ID pour les autres méthodes
            $hotelId = $hotel->idHotel;

            // Récupérer les chambres disponibles selon les critères de recherche
            $availableChambres = $this->getAvailableChambres($hotelId, $searchParams);

            // Calculer les statistiques des avis
            //$reviewStats = $this->getReviewStats($hotelId);

            return [
                'hotel' => $hotel,
                'available_chambres' => $availableChambres,
                //'review_stats' => $reviewStats,
                'search_params' => $searchParams
            ];
        });
    }

    /**
     * Récupérer les chambres disponibles selon les critères
     */
    public function getAvailableChambres(int $hotelId, array $searchParams)
{
    try {
        $checkIn = Carbon::parse($searchParams['check_in']);
        $checkOut = Carbon::parse($searchParams['check_out']);
        $adults = $searchParams['adults'] ?? 1;
        $children = $searchParams['children'] ?? 0;
        $totalPersons = $adults + $children;

        // ✅ STATUTS QUI BLOQUENT LA CHAMBRE (doivent être EXACTS comme dans votre base)
        $statutsBloquants = [
            'confirmée',    // Réservation confirmée
            'check-in',     // Client présent dans la chambre
            'en_attente'   // En attente de paiement/confirmation
        ];

        $chambres = Chambre::where('chambres.idHotel', $hotelId)
            // ✅ FILTRES CHAMBRE
            ->where('chambres.statut', 'disponible')        // Statut chambre = disponible
            ->where('chambres.is_active', true)             // Chambre active
            ->where('chambres.capacite', '>=', $totalPersons) // Capacité suffisante
            
            // ✅ EXCLURE LES CHAMBRES AVEC RÉSERVATIONS ACTIVES PENDANT CETTE PÉRIODE
            ->whereDoesntHave('reservations', function($query) use ($checkIn, $checkOut, $statutsBloquants) {
                $query->whereIn('statut', $statutsBloquants) // Uniquement les statuts BLOQUANTS
                      ->where(function($q) use ($checkIn, $checkOut) {
                          // ✅ LOGIQUE SIMPLIFIÉE ET CORRECTE :
                          // La réservation chevauche la période demandée
                          $q->where('date_debut', '<', $checkOut)   // Réservation commence AVANT la fin
                            ->where('date_fin', '>', $checkIn);     // Réservation se termine APRÈS le début
                      });
            })
            ->with([
                'typeChambre:id,nom',
                'equipements:id,nom',
                'images:id,chambre_id,image_path,is_principale'
            ])
            ->get();

        return $chambres->map(function($chambre) use ($checkIn, $checkOut, $searchParams) {
            return $this->enrichChambreData($chambre, $checkIn, $checkOut, $searchParams);
        });

    } catch (\Exception $e) {
        \Log::error('❌ Erreur getAvailableChambres', [
            'hotel_id' => $hotelId,
            'search_params' => $searchParams,
            'erreur' => $e->getMessage()
        ]);
        return [];
    }
}

    /**
     * Enrichir les données de la chambre avec calculs spécifiques
     */
    private function enrichChambreData(Chambre $chambre, Carbon $checkIn, Carbon $checkOut, array $searchParams)
    {
        $nights = $checkIn->diffInDays($checkOut);
        $basePrice = $chambre->prix_nuitee * $nights;
        
        // Calcul des taxes et frais (exemple)
        $taxRate = 0.10; // 10% de taxe
        $taxes = $basePrice * $taxRate;
        $fraisService = 50; // Frais de service fixes
        $totalPrice = $basePrice + $taxes + $fraisService;

        // Vérifier les promotions
        $promotion = $this->getCurrentPromotion($chambre);
        $discountedPrice = $promotion ? $totalPrice * (1 - $promotion['discount_rate']) : null;

        return [
            'chambre_id' => $chambre->chambre_id,
            'numero_chambre' => $chambre->numero_chambre,
            'type_chambre' => $chambre->typeChambre->nom,
            'description' => $chambre->typeChambre->description,
            'capacite' => $chambre->capacite,
            'prix_nuitee' => $chambre->prix_nuitee,
            'equipements' => $chambre->equipements,
            'images' => $chambre->images,
            
            // Données calculées pour la réservation
            'nights' => $nights,
            'base_price' => $basePrice,
            'taxes' => $taxes,
            'frais_service' => $fraisService,
            'total_price' => $totalPrice,
            'promotion' => $promotion,
            'discounted_price' => $discountedPrice,
            'prix_final' => $discountedPrice ?? $totalPrice,
            
            // Informations de disponibilité
            'available' => true,
            'check_in' => $checkIn->format('Y-m-d'),
            'check_out' => $checkOut->format('Y-m-d'),
            'adults' => $searchParams['adults'],
            'children' => $searchParams['children']
        ];
    }

    /**
     * Récupérer les promotions actuelles pour une chambre
     */
    private function getCurrentPromotion(Chambre $chambre)
    {
        // Implémentez votre logique de promotion ici
        // Exemple basique
        $today = now();
        
        // Promotion d'exemple : 15% de réduction pour les chambres de luxe
        if (str_contains(strtolower($chambre->typeChambre->nom), 'luxe') && $today->month == 12) {
            return [
                'name' => 'Promotion Hivernale',
                'discount_rate' => 0.15,
                'description' => '15% de réduction sur les chambres de luxe'
            ];
        }

        return null;
    }

    /**
     * Vérifier la disponibilité en temps réel d'une chambre
     */
    public function checkChambreAvailability(int $chambreId, string $checkIn, string $checkOut): bool
    {
        $checkIn = Carbon::parse($checkIn);
        $checkOut = Carbon::parse($checkOut);

        return Chambre::where('chambre_id', $chambreId)
            ->where('statut', 'disponible')
            ->whereDoesntHave('reservations', function($query) use ($checkIn, $checkOut) {
                $query->whereNotIn('statut', ['annulée', 'check-out'])
                      ->where(function($q) use ($checkIn, $checkOut) {
                          $q->whereBetween('date_debut', [$checkIn, $checkOut])
                            ->orWhereBetween('date_fin', [$checkIn, $checkOut])
                            ->orWhere(function($q2) use ($checkIn, $checkOut) {
                                $q2->where('date_debut', '<=', $checkIn)
                                   ->where('date_fin', '>=', $checkOut);
                            });
                      });
            })
            ->exists();
    }
}
<?php

namespace App\Services\Reservation\Helpers;

use App\Models\Chambre;
use App\Services\Reservation\Helpers\PricingCalculatorService;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

/**
 * Helper pour les calculs de tarification
 * Utilise PricingCalculatorService comme source unique de vérité
 */
class ReservationCalculator
{
    /**
     * Service de pricing dynamique
     */
    private static ?PricingCalculatorService $pricingService = null;

    /**
     * Obtenir l'instance du service de pricing
     */
    private static function getPricingService(): PricingCalculatorService
    {
        if (self::$pricingService === null) {
            self::$pricingService = app(PricingCalculatorService::class);
        }
        return self::$pricingService;
    }

    /**
     * ✅ MÉTHODE PRINCIPALE: Calculer le total d'une réservation (DYNAMIQUE)
     * 
     * @param Chambre $chambre
     * @param string $dateDebut
     * @param string $dateFin
     * @param array $options
     * @return array
     */
    public static function calculateReservationTotal(
        Chambre $chambre,
        string $dateDebut,
        string $dateFin,
        array $options = []
    ): array {
        // 1. Calculer nombre de nuits
        $start = Carbon::parse($dateDebut);
        $end = Carbon::parse($dateFin);
        $nombreNuits = $start->diffInDays($end);
        // 2. ✅ Utiliser PricingCalculatorService pour calculs dynamiques
        $pricingService = self::getPricingService();
        
        $isAgence = $options['is_agence'] ?? false;
        $codePays = $options['code_pays'] ?? 'MA';
        $hotelId = $chambre->idHotel ?? null;
        $agenceId = $options['idAgence'] ?? null;

        // Calcul du pricing selon le type
        if ($isAgence && $agenceId) {
            // Réservation AGENCE (avec commissions)
            $pricing = $pricingService->calculateForFrontend(
                (float) $chambre->prix_nuitee,
                $nombreNuits,
                $codePays,
                $hotelId,
                $agenceId
            );
        } else {
            // Réservation CLIENT DIRECT (sans commissions)
            $pricing = $pricingService->calculateForClientDirect(
                (float) $chambre->prix_nuitee,
                $nombreNuits,
                $codePays,
                $hotelId
            );
        }
        // 3. ✅ Formater pour correspondre au format attendu par Reservation
        $result = [
            'nombre_nuits' => $nombreNuits,
            'prix_nuitee_ht' => (float) $chambre->prix_nuitee,
            'prix_nuitee_ttc' => $pricing['prix']['par_nuit'] ?? ((float) $chambre->prix_nuitee * 1.10),
            
            // Montants HT/TVA/TTC
            'montant_ht' => (float) $pricing['prix']['base_ht'],
            'montant_tva' => (float) $pricing['taxes']['tva']['montant'],
            'taux_tva' => (float) ($pricing['taxes']['tva']['taux'] / 100), // Convertir en décimal
            'montant_taxe_sejour' => (float) $pricing['taxes']['sejour']['montant'],
            'montant_ttc' => (float) $pricing['prix']['total'],
        ];

        // 4. ✅ Ajouter commissions si réservation agence
        if ($isAgence && isset($pricing['commissions'])) {
            $result['montant_commission_plateforme'] = (float) $pricing['commissions']['plateforme']['montant'];
            $result['montant_commission_agence'] = (float) $pricing['commissions']['agence']['montant'];
            $result['montant_reversement_hotel'] = (float) $pricing['repartition']['hotel_net'];
        } else {
            $result['montant_commission_plateforme'] = 0.00;
            $result['montant_commission_agence'] = 0.00;
            $result['montant_reversement_hotel'] = (float) $pricing['prix']['base_ht'];
        }

        return $result;
    }

    /**
     * Calculer le montant avec services supplémentaires
     * 
     * @param float $montantBase
     * @param array $services
     * @return float
     */
    public static function calculateTotalWithServices(float $montantBase, array $services = []): float
    {
        $totalServices = collect($services)->sum('total_price');
        return $montantBase + $totalServices;
    }

    /**
     * ✅ Méthodes utilitaires (conservées pour compatibilité)
     */
    public static function calculateNuits(string $dateDebut, string $dateFin): int
    {
        $debut = Carbon::parse($dateDebut);
        $fin = Carbon::parse($dateFin);
        return $debut->diffInDays($fin);
    }

    public static function calculateMontantHT(float $prixNuitee, int $nuits): float
    {
        return $prixNuitee * $nuits;
    }

    public static function calculateTVA(float $montantHT, float $tauxTVA = 0.10): float
    {
        return round($montantHT * $tauxTVA, 2);
    }

    public static function calculateMontantTTC(float $montantHT, float $montantTVA): float
    {
        return $montantHT + $montantTVA;
    }
}
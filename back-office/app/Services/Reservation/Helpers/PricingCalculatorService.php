<?php
// app/Services/Agence/PricingCalculatorService.php

namespace App\Services\Reservation\Helpers;

use App\Models\ParametreTarification;
use App\Models\Chambre;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Exception;

class PricingCalculatorService
{
    private const CACHE_TTL = 36; // 1h

    // ================================================================
    // 🆕 NOUVELLE MÉTHODE : Calculer le total d'une réservation (avec extras)
    // ================================================================
    public function calculateReservationTotal(array $reservationData): float
    {
        // 1. Récupérer la chambre
        $chambre = Chambre::findOrFail($reservationData['chambre_id']);
        // 2. Calculer nombre de nuits
        $checkIn = Carbon::parse($reservationData['date_debut']);
        $checkOut = Carbon::parse($reservationData['date_fin']);
        $nights = $checkOut->diffInDays($checkIn, true);
        if ($nights <= 0) {
            throw new Exception("Le nombre de nuits doit être supérieur à 0");
        }
        

        // 3. Calculer le prix de l'hébergement ( logique existante)
        $isAgence = !empty($reservationData['idAgence']);

        $pricingHebergement = $isAgence
            ? $this->calculateForFrontend(
                $chambre->prix_nuitee,
                $nights,
                $reservationData['code_pays'] ?? 'MA',
                $chambre->hotel_id ?? null,
                $reservationData['idAgence']
            )
            : $this->calculateForClientDirect(
                $chambre->prix_nuitee,
                $nights,
                $reservationData['code_pays'] ?? 'MA',
                $chambre->hotel_id ?? null
            );


        // 4. Calculer le total des services extras
        $extrasTotal = 0;
        if (isset($reservationData['services']) && is_array($reservationData['services'])) {
            foreach ($reservationData['services'] as $service) {
                $quantity = $service['quantity'] ?? 1;
                $unitPrice = $service['unit_price'] ?? 0;
                $extrasTotal += $unitPrice * $quantity;
            }
        }

        // 5. Total final = Prix hébergement TTC + Services extras
        $totalFinal = $pricingHebergement['prix']['total'] + $extrasTotal;
        return round($totalFinal, 2);
    }

    // ================================================================
    //  MÉTHODE PRINCIPALE EXISTANTE (inchangée)
    // ================================================================
    public function calculateForFrontend(
        float $prixParNuit,
        int $nuits,
        string $codePays = 'MA',
        ?int $hotelId = null,
        ?int $agenceId = null
    ): array {
        $rates = $this->getRates($hotelId, $agenceId, $codePays);

        // 1. Prix de BASE HT (ce que l'hôtel devrait recevoir)
        $prixBaseHT = $prixParNuit * $nuits;
        
        // 2. Calcul des commissions (sur le prix de base)
        $montantCommissionPlateforme = $rates['commission_plateforme']['mode'] === 'pourcentage'
            ? $prixBaseHT * $rates['commission_plateforme']['valeur'] / 100
            : $rates['commission_plateforme']['valeur'];

        $montantCommissionAgence = $rates['commission_agence']['mode'] === 'pourcentage'
            ? $prixBaseHT * $rates['commission_agence']['valeur'] / 100
            : $rates['commission_agence']['valeur'];

        $totalCommissions = $montantCommissionPlateforme + $montantCommissionAgence;
        
        // 3. Prix HT FINAL (avec commissions incluses)
        $prixHTFinal = $prixBaseHT + $totalCommissions;
        
        // 4. Calcul des taxes (sur le prix HT final)
        $montantTVA = $rates['tva']['mode'] === 'pourcentage'
            ? $prixHTFinal * $rates['tva']['valeur'] / 100
            : $rates['tva']['valeur'];

        $montantTaxeSejour = $rates['taxe_sejour']['mode'] === 'fixe'
            ? $rates['taxe_sejour']['valeur'] * $nuits
            : $prixHTFinal * $rates['taxe_sejour']['valeur'] / 100;

        $totalTaxes = $montantTVA + $montantTaxeSejour;
        
        // 5. Total TTC
        $totalTTC = $prixHTFinal + $totalTaxes;

        return [
            'prix' => [
                'total' => round($totalTTC, 2),
                'ht' => round($prixHTFinal, 2),
                'base_ht' => round($prixBaseHT, 2),
                'par_nuit' => $prixParNuit,
                'nuits' => $nuits
            ],
            'taxes' => [
                'total' => round($totalTaxes, 2),
                'tva' => [
                    'taux' => $rates['tva']['valeur'],
                    'mode' => $rates['tva']['mode'],
                    'montant' => round($montantTVA, 2)
                ],
                'sejour' => [
                    'taux' => $rates['taxe_sejour']['valeur'],
                    'mode' => $rates['taxe_sejour']['mode'],
                    'montant' => round($montantTaxeSejour, 2)
                ]
            ],
            'commissions' => [
                'total' => round($totalCommissions, 2),
                'plateforme' => [
                    'valeur' => $rates['commission_plateforme']['valeur'],
                    'mode' => $rates['commission_plateforme']['mode'],
                    'montant' => round($montantCommissionPlateforme, 2)
                ],
                'agence' => [
                    'valeur' => $rates['commission_agence']['valeur'],
                    'mode' => $rates['commission_agence']['mode'],
                    'montant' => round($montantCommissionAgence, 2)
                ],
                'pourcentage_sur_base' => round(($totalCommissions / $prixBaseHT) * 100, 1)
            ],
            'repartition' => [
                'hotel_net' => round($prixBaseHT, 2),
                'commission_plateforme' => round($montantCommissionPlateforme, 2),
                'commission_agence' => round($montantCommissionAgence, 2),
                'total_avant_taxes' => round($prixHTFinal, 2),
                'total_taxes' => round($totalTaxes, 2),
                'client_paye' => round($totalTTC, 2)
            ]
        ];
    }

    public function calculateForClientDirect(
        float $prixParNuit,
        int $nuits,
        string $codePays = 'MA',
        ?int $hotelId = null
    ): array {
        $rates = $this->getRates($hotelId, null, $codePays);

        // 1. Prix de BASE HT (sans commissions pour client direct)
        $prixBaseHT = $prixParNuit * $nuits;
        
        // 2. Calcul des taxes UNIQUEMENT (pas de commissions pour B2C)
        $montantTVA = $rates['tva']['mode'] === 'pourcentage'
            ? $prixBaseHT * $rates['tva']['valeur'] / 100
            : $rates['tva']['valeur'];

        $montantTaxeSejour = $rates['taxe_sejour']['mode'] === 'fixe'
            ? $rates['taxe_sejour']['valeur'] * $nuits
            : $prixBaseHT * $rates['taxe_sejour']['valeur'] / 100;

        $totalTaxes = $montantTVA + $montantTaxeSejour;
        
        // 3. Total TTC (sans commissions)
        $totalTTC = $prixBaseHT + $totalTaxes;

        return [
            'prix' => [
                'total' => round($totalTTC, 2),
                'base_ht' => round($prixBaseHT, 2),
                'par_nuit' => $prixParNuit,
                'nuits' => $nuits
            ],
            'taxes' => [
                'total' => round($totalTaxes, 2),
                'tva' => [
                    'taux' => $rates['tva']['valeur'],
                    'mode' => $rates['tva']['mode'],
                    'montant' => round($montantTVA, 2)
                ],
                'sejour' => [
                    'taux' => $rates['taxe_sejour']['valeur'],
                    'mode' => $rates['taxe_sejour']['mode'],
                    'montant' => round($montantTaxeSejour, 2)
                ]
            ],
            'repartition' => [
                'hotel_net' => round($prixBaseHT, 2),
                'total_taxes' => round($totalTaxes, 2),
                'client_paye' => round($totalTTC, 2)
            ]
        ];
    }

    // ================================================================
    // TOUTES VOS MÉTHODES PRIVÉES EXISTANTES (inchangées)
    // ================================================================
    private function getRates(?int $hotelId, ?int $agenceId, string $codePays): array
    {
        $cacheKey = "rates_v3_{$hotelId}_{$agenceId}_{$codePays}";
        return Cache::remember($cacheKey, self::CACHE_TTL, function () use ($hotelId, $agenceId, $codePays) {
            
            // ✅ 1. INITIALISER LES VALEURS PAR DÉFAUT D'ABORD
            $rates = [
                'tva' => ['valeur' => 0.0, 'mode' => 'pourcentage'],
                'commission_plateforme' => ['valeur' => 0.0, 'mode' => 'pourcentage'],
                'commission_agence' => ['valeur' => 0.0, 'mode' => 'pourcentage'],
                'taxe_sejour' => ['valeur' => 0.0, 'mode' => 'fixe']
            ];

            // ✅ 2. CHARGER TOUS LES PARAMÈTRES ACTIFS PERTINENTS
            $params = ParametreTarification::where('est_actif', 1)
            ->whereIn('type_frais', ['tva', 'commission_plateforme', 'commission_agence', 'taxe_sejour'])
            ->where(function ($q) use ($hotelId, $agenceId, $codePays) {

                $q->orWhere(function($sq) use ($codePays) {
                    $sq->where('entite_type', 'hotel')
                    ->whereNull('entite_id')
                    ->where('code_pays', $codePays)
                    ->where('type_frais', 'tva');
                });

                // TAXE DE SÉJOUR
                if ($hotelId) {
                    $q->orWhere(function($sq) use ($hotelId) {
                        $sq->where('entite_type', 'hotel')
                        ->where('entite_id', $hotelId)
                        ->where('type_frais', 'taxe_sejour');
                    });
                }

                $q->orWhere(function($sq) use ($codePays) {
                    $sq->where('entite_type', 'hotel')
                    ->whereNull('entite_id')
                    ->where('code_pays', $codePays)
                    ->where('type_frais', 'taxe_sejour');
                });

                // COMMISSION AGENCE
                if ($agenceId) {
                    $q->orWhere(function($sq) use ($agenceId) {
                        $sq->where('entite_type', 'agence')
                        ->where('entite_id', $agenceId)
                        ->where('type_frais', 'commission_agence');
                    });
                }

                $q->orWhere(function($sq) {
                    $sq->where('entite_type', 'agence')
                    ->whereNull('entite_id')
                    ->where('type_frais', 'commission_agence');
                });

                // COMMISSION PLATEFORME
                $q->orWhere(function($sq) {
                    $sq->where('entite_type', 'plateforme')
                    ->whereNull('entite_id')
                    ->where('type_frais', 'commission_plateforme');
                });

            })
            ->get();

            // ✅ 3. APPLIQUER LA LOGIQUE DE PRIORITÉ
            
            // TVA
            $tvaSpecifique = $params->first(fn($p) =>
                $p->type_frais === 'tva' &&
                $p->entite_type === 'hotel' &&
                $p->entite_id === $hotelId
            );

            if ($tvaSpecifique) {
                $rates['tva'] = $this->extractValue($tvaSpecifique);
            } else {
                $tvaGenerale = $params->first(fn($p) =>
                    $p->type_frais === 'tva' &&
                    $p->entite_type === 'hotel' &&
                    $p->entite_id === null &&
                    $p->code_pays === $codePays
                );

                if ($tvaGenerale) {
                    $rates['tva'] = $this->extractValue($tvaGenerale);
                }
            }

            // COMMISSION AGENCE
            $commissionAgenceSpecifique = $params->first(fn($p) =>
                $p->type_frais === 'commission_agence' &&
                $p->entite_type === 'agence' &&
                $p->entite_id === $agenceId
            );

            if ($commissionAgenceSpecifique) {
                $rates['commission_agence'] = $this->extractValue($commissionAgenceSpecifique);
            } else {
                $commissionAgenceGenerale = $params->first(fn($p) =>
                    $p->type_frais === 'commission_agence' &&
                    $p->entite_type === 'agence' &&
                    $p->entite_id === null
                );

                if ($commissionAgenceGenerale) {
                    $rates['commission_agence'] = $this->extractValue($commissionAgenceGenerale);
                }
            }

            // COMMISSION PLATEFORME
            $commissionPlateforme = $params->first(fn($p) =>
                $p->type_frais === 'commission_plateforme' &&
                $p->entite_type === 'plateforme'
            );

            if ($commissionPlateforme) {
                $rates['commission_plateforme'] = $this->extractValue($commissionPlateforme);
            }

            // TAXE DE SÉJOUR
            $taxeSejourSpecifique = $params->first(fn($p) =>
                $p->type_frais === 'taxe_sejour' &&
                $p->entite_type === 'hotel' &&
                $p->entite_id === $hotelId
            );

            if ($taxeSejourSpecifique) {
                $rates['taxe_sejour'] = $this->extractValue($taxeSejourSpecifique);
            } else {
                $taxeSejourPays = $params->first(fn($p) =>
                    $p->type_frais === 'taxe_sejour' &&
                    $p->entite_type === 'hotel' &&
                    $p->entite_id === null &&
                    $p->code_pays === $codePays
                );

                if ($taxeSejourPays) {
                    $rates['taxe_sejour'] = $this->extractValue($taxeSejourPays);
                }
            }

            return $rates;
        });
    }

    private function extractValue($param): array
    {
        return [
            'valeur' => $param->mode_calcul === 'fixe'
                ? (float) $param->montant_fixe
                : (float) $param->taux,
            'mode' => $param->mode_calcul
        ];
    }
    public function formatPrice(float $amount, string $devise = 'MAD'): string
    {
        return number_format($amount, 2, ',', ' ') . ' ' . $devise;
    }
}
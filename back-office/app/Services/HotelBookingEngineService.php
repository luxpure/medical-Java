<?php

namespace App\Services;

use App\Models\Hotel;
use App\Models\Chambre;
use App\Services\Reservation\Helpers\PricingCalculatorService;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class HotelBookingEngineService
{
    public function __construct(
        private readonly PricingCalculatorService $pricingService
    ) {}

    /**
     * ✅ Récupérer uniquement les infos essentielles de l'hôtel
     */
public function getHotelCompleteInfo(string $hotelSlug)
{
    try {
        // 🚀 Chargement optimisé avec eager loading pour éviter le problème N+1
        $hotel = Hotel::where('slug', $hotelSlug)->with([
                // Images de l'hôtel
                'images' => function($query) {
                    $query->orderBy('is_primary', 'desc')
                          ->orderBy('created_at', 'asc');
                },
                
                // Types de chambres disponibles avec leurs infos complètes
                'chambres' => function($query) {
                    $query->where('statut', 'disponible')
                          ->with([
                              'typeChambre', // Type de la chambre
                              'equipements', // Équipements de chaque chambre
                              'images' => function($q) {
                                  $q->orderBy('is_principale', 'desc');
                              }
                          ])
                          ->orderBy('prix_nuitee', 'asc');
                },
                
                // Équipements de l'hôtel
                'equipements' => function($query) {
                    $query->orderBy('nom', 'asc');
                },

                'servicesExtras' => function($query) {
                    $query->where('is_active', true)
                        ->with('category') 
                        ->orderBy('is_popular', 'desc');
                },
                
                
            ])
            ->firstOrFail();

        // 📊 Préparer les données structurées pour le booking engine
        $response = [
            'success' => true,
            'data' => [
                // ✅ INFORMATIONS GÉNÉRALES
                'hotel' => [
                    'id' => $hotel->idHotel,
                    'nom' => $hotel->nom,
                    'slug' => $hotel->slug,
                    'description' => $hotel->description,
                    'etoiles' => $hotel->etoiles,
                    'categorie' => $hotel->categorie,
                    
                    // Coordonnées
                    'contact' => [
                        'email' => $hotel->email,
                        'telephone' => $hotel->telephone,
                        'fax' => $hotel->fax,
                        'site_web' => $hotel->site_web,
                    ],
                    
                    // Localisation
                    'localisation' => [
                        'adresse' => $hotel->adresse,
                        'ville' => $hotel->ville,
                        'pays' => $hotel->pays,
                        'code_pays' => $hotel->code_pays,
                        'latitude' => $hotel->latitude,
                        'longitude' => $hotel->longitude,
                    ],
                    
                    // Caractéristiques
                    'caracteristiques' => [
                        'nombre_chambres_total' => $hotel->nombre_chambres_total,
                        'nombre_etages' => $hotel->nombre_etages,
                        'annee_construction' => $hotel->annee_construction,
                        'animaux_acceptes' => $hotel->animaux_acceptes,
                        'frais_animaux' => $hotel->frais_animaux,
                    ],
                    
                    // Horaires et politiques
                    'politiques' => [
                        'check_in_time' => $hotel->check_in_time,
                        'check_out_time' => $hotel->check_out_time,
                        'delai_annulation_gratuite' => $hotel->delai_annulation_gratuite,
                        'conditions_generales' => $hotel->conditions_generales,
                        'modalites_paiement' => $hotel->modalites_paiement,
                    ],
                    
                    // Fiscalité
                    'fiscalite' => [
                        'applique_taxe_sejour' => $hotel->applique_taxe_sejour,
                        'montant_taxe_sejour' => $hotel->montant_taxe_sejour,
                        'taux_tva_defaut' => $hotel->taux_tva_defaut,
                        'assujetti_tva' => $hotel->assujetti_tva,
                    ],
                ],
                
                // ✅ IMAGES (avec image principale en premier)
                'images' => $hotel->images->map(function($image) {
                    return [
                        'id' => $image->id,
                        'url' => $image->url,
                        'path' => $image->image_path,
                        'is_primary' => $image->is_primary,
                    ];
                }),
                
                // ✅ CHAMBRES GROUPÉES PAR TYPE
                'chambres' => $this->groupChambresByType($hotel->chambres),
                
                // ✅ STATISTIQUES DES CHAMBRES
                'chambres_stats' => [
                    'total_disponible' => $hotel->chambres->count(),
                    'prix_min' => $hotel->chambres->min('prix_nuitee'),
                    'prix_max' => $hotel->chambres->max('prix_nuitee'),
                    'capacite_max' => $hotel->chambres->max('capacite'),
                ],
                
                // ✅ ÉQUIPEMENTS DE L'HÔTEL
                'equipements' => $hotel->equipements->map(function($equipement) {
                    return [
                        'id' => $equipement->id,
                        'nom' => $equipement->nom,
                    ];
                }),
                
                // ✅ SERVICES (groupés par catégorie)
                'services' => $this->groupServicesByCategory($hotel->servicesExtras),
            ],
            
            // 📅 Métadonnées
            'meta' => [
                'loaded_at' => now()->toIso8601String(),
                'currency' => 'MAD',
            ]
        ];

        return $response;

    } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
        return [
            'success' => false,
            'message' => 'Hôtel non trouvé ou inactif',
            'error_code' => 'HOTEL_NOT_FOUND'
        ];
    } catch (\Exception $e) {
        \Log::error('Erreur getHotelCompleteInfo', [
            'slug' => $hotelSlug,
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString()
        ]);
        
        return [
            'success' => false,
            'message' => 'Erreur lors du chargement des informations de l\'hôtel',
            'error_code' => 'LOADING_ERROR'
        ];
    }
}

/**
 * 🏷️ Grouper les chambres par type avec leurs détails
 */
private function groupChambresByType($chambres)
{
    return $chambres->groupBy('type_chambre_id')->map(function($group) {
        $firstChambre = $group->first();
        
        return [
            'type' => [
                'id' => $firstChambre->typeChambre->id ?? null,
                'nom' => $firstChambre->typeChambre->nom ?? 'Type non défini',
                'image' => asset($firstChambre->typeChambre->image_path),
            ],
            'nombre_disponible' => $group->count(),
            'prix_min' => $group->min('prix_nuitee'),
            'prix_max' => $group->max('prix_nuitee'),
            'capacite_max' => $group->max('capacite'),
            'superficie_moyenne' => round($group->avg('superficie'), 2),
            
            // Détails d'une chambre représentative
            'exemple_chambre' => [
                'id' => $firstChambre->chambre_id,
                'numero' => $firstChambre->numero_chambre,
                'capacite' => $firstChambre->capacite,
                'prix_nuitee' => $firstChambre->prix_nuitee,
                'superficie' => $firstChambre->superficie,
                'disponibilite_externe' => $firstChambre->disponibilite_externe,
                
                // Images de la chambre
                'images' => $firstChambre->images->map(function($img) {
                    return [
                        'id' => $img->id,
                        'url' => asset($img->image_path),
                        'is_principale' => $img->is_principale,
                    ];
                }),
                
                // Équipements de la chambre
                'equipements' => $firstChambre->equipements->map(function($equip) {
                    return [
                        'id' => $equip->id,
                        'nom' => $equip->nom ?? 'Équipement',
                    ];
                }),
            ],
            
            // Liste complète des chambres de ce type
            'chambres' => $group->map(function($chambre) {
                return [
                    'id' => $chambre->chambre_id,
                    'numero' => $chambre->numero_chambre,
                    'prix_nuitee' => $chambre->prix_nuitee,
                    'capacite' => $chambre->capacite,
                    'superficie' => $chambre->superficie,
                    'disponibilite_externe' => $chambre->disponibilite_externe,
                ];
            })->values(),
        ];
    })->values();
}

/**
 * 🎯 Grouper les services par catégorie
 */
private function groupServicesByCategory($services)
{
    // On groupe par le nom de la catégorie chargée via la relation
    return $services->groupBy(function($item) {
        return $item->category ? $item->category->name : 'Autres';
    })->map(function($group, $categoryName) {
        return [
            'categorie' => $categoryName,
            'services' => $group->map(function($service) {
                return [
                    'id' => $service->services_id,
                    'nom' => $service->name,
                    'description' => $service->description,
                    'prix' => $service->price,
                    'devise' => $service->currency,
                    'duree' => $service->duration,
                    'par_personne' => $service->per_person,
                    'max_quantite' => $service->max_quantity,
                    'disponibilite' => [
                        'jours' => $service->available_days,
                        'horaires' => $service->available_hours,
                    ],
                    'images' => $service->images,
                    'conditions' => $service->terms_conditions,
                ];
            })->values(),
        ];
    })->values();
}

    /**
     * ✅ Récupérer les chambres disponibles avec PRIX DYNAMIQUES
     */
    public function getHotelDetails(string $hotelSlug, array $searchParams)
    {
        try {
            // Récupérer l'hôtel
            $hotel = Hotel::where('slug', $hotelSlug)
                ->select('idHotel', 'slug', 'nom', 'telephone', 'email', 'description', 'adresse', 'etoiles', 'ville', 'pays')
                ->firstOrFail();

            // ✅ Récupérer les chambres avec tarification dynamique
            $availableChambres = $this->getAvailableChambres($hotel->idHotel, $searchParams);

            return [
                'success' => true,
                'data' => [
                    'hotel' => $hotel,
                    'available_chambres' => $availableChambres,
                    'search_summary' => [
                        'check_in' => $searchParams['check_in'],
                        'check_out' => $searchParams['check_out'],
                        'adults' => $searchParams['adults'],
                        'children' => $searchParams['children'],
                        'total_results' => count($availableChambres)
                    ]
                ]
            ];

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return [
                'success' => false,
                'message' => 'Hôtel non trouvé'
            ];
        } catch (\Exception $e) {
            Log::error('Erreur recherche chambres', [
                'error' => $e->getMessage(),
                'slug' => $hotelSlug,
            ]);

            return [
                'success' => false,
                'message' => 'Erreur lors de la recherche des chambres'
            ];
        }
    }

    /**
     * ✅ MODIFIÉ: Utilisation du PricingCalculatorService
     */
    private function getAvailableChambres(int $hotelId, array $searchParams)
    {
        try {
            $checkIn = Carbon::parse($searchParams['check_in']);
            $checkOut = Carbon::parse($searchParams['check_out']);
            $adults = $searchParams['adults'] ?? 1;
            $children = $searchParams['children'] ?? 0;
            $totalPersons = $adults + $children;

            // Statuts qui rendent la chambre indisponible
            $statutsBloquants = ['confirmée', 'check-in', 'en_attente'];

            $chambres = Chambre::where('chambres.idHotel', $hotelId)
                ->where('chambres.statut', 'disponible')
                ->where('chambres.is_active', true)
                ->where('chambres.capacite', '>=', $totalPersons)
                
                // Exclure les chambres avec réservations qui chevauchent
                ->whereDoesntHave('reservations', function($query) use ($checkIn, $checkOut, $statutsBloquants) {
                    $query->whereIn('statut', $statutsBloquants)
                        ->where(function($q) use ($checkIn, $checkOut) {
                            // Cas 1: Réservation commence pendant la période recherchée
                            $q->whereBetween('date_debut', [$checkIn, $checkOut])
                                // Cas 2: Réservation se termine pendant la période recherchée
                                ->orWhereBetween('date_fin', [$checkIn, $checkOut])
                                // Cas 3: Réservation englobe toute la période recherchée
                                ->orWhere(function($q2) use ($checkIn, $checkOut) {
                                    $q2->where('date_debut', '<=', $checkIn)
                                    ->where('date_fin', '>=', $checkOut);
                                });
                        });
                })
                // Relations nécessaires
                ->with([
                    'typeChambre:id,nom',
                    'equipements:id,nom',
                    'images' => function($query) {
                        $query->select('id', 'chambre_id', 'image_path', 'is_principale')
                              ->orderBy('is_principale', 'desc');
                    }
                ])
                ->get();

            // ✅ Formater avec tarification dynamique
            return $chambres->map(function($chambre) use ($checkIn, $checkOut, $searchParams) {
                return $this->formatChambreData($chambre, $checkIn, $checkOut, $searchParams);
            })->toArray();

        } catch (\Exception $e) {
            Log::error('Erreur getAvailableChambres', [
                'error' => $e->getMessage(),
            ]);
            return [];
        }
    }

    /**
     * ✅ MODIFIÉ: Utilisation du service de calcul dynamique
     */
    private function formatChambreData(Chambre $chambre, Carbon $checkIn, Carbon $checkOut, array $searchParams)
    {
        // Nombre de nuits
        $nights = $checkIn->diffInDays($checkOut);

        // ✅ CALCUL DYNAMIQUE via PricingCalculatorService
        // Pour B2C: PAS de commissions, seulement TVA + taxe séjour
        $pricing = $this->pricingService->calculateForClientDirect(
            $chambre->prix_nuitee,
            $nights,
            $searchParams['code_pays'] ?? 'MA',
            $chambre->idHotel
        );

        return [
            'chambre_id' => $chambre->chambre_id,
            'numero_chambre' => $chambre->numero_chambre,
            'type_chambre' => [
                'id' => $chambre->typeChambre->id,
                'nom' => $chambre->typeChambre->nom,
                'description' => $chambre->typeChambre->description ?? 'Chambre confortable',
            ],
            'capacite' => $chambre->capacite,
            
            // ✅ PRIX DYNAMIQUES (calculés par le service)
            'prix_nuitee' => (float) $chambre->prix_nuitee,
            'nights' => $nights,
            'prix_base_ht' => $pricing['prix']['base_ht'],
            'taxes' => $pricing['taxes'],
            'prix_total_ttc' => $pricing['prix']['total'],
            
            // Décomposition pour affichage
            'decomposition' => [
                'prix_base' => $pricing['prix']['base_ht'],
                'tva' => $pricing['taxes']['tva']['montant'],
                'taxe_sejour' => $pricing['taxes']['sejour']['montant'],
                'total_ttc' => $pricing['prix']['total'],
            ],
            
            // Équipements
            'equipements' => $chambre->equipements->map(function($equipement) {
                return [
                    'id' => $equipement->id,
                    'nom' => $equipement->nom
                ];
            })->toArray(),
            
            // Images
            'images' => $chambre->images->map(function($image) {
                return [
                    'id' => $image->id,
                    'image_path' => $image->image_path,
                    'is_principale' => $image->is_principale
                ];
            })->toArray(),
            
            // Infos de disponibilité
            'check_in' => $checkIn->format('Y-m-d'),
            'check_out' => $checkOut->format('Y-m-d'),
        ];
    }

    
}
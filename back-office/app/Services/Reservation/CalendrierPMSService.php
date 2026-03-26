<?php

namespace App\Services\Reservation;

use App\Models\Chambre;
use App\Models\TypeChambre;
use App\Models\Reservation;
use App\Models\Client;
use Carbon\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Services\Reservation\Helpers\PricingCalculatorService;
use App\Services\Reservation\HotelReservationService;

/**
 * 📅 Service Calendrier PMS
 * Gère les données pour le calendrier interactif
 */
class CalendrierPMSService
{
    public function __construct(
        private readonly HotelReservationService $reservationService,
        private readonly PricingCalculatorService $pricingService
    ) {}

    /**
     * 🏨 Obtenir les types de chambres avec disponibilités
     * 
     * @param int $hotelId
     * @param string|null $dateDebut
     * @param string|null $dateFin
     * @return Collection
     */
    public function getRoomTypes(int $hotelId): Collection
    {
        $checkIn = Carbon::now();
        $checkOut = Carbon::now()->addDays(1);
        // Récupérer tous les types de chambres de l'hôtel
        $typesChambres = TypeChambre::withCount([
            'chambres' => function ($query) use ($hotelId) {
                $query->where('idHotel', $hotelId)
                    ->where('is_active', true);
            }
        ])
        ->having('chambres_count', '>', 0)
        ->get()
        ->map(function ($type) use ($hotelId, $checkIn, $checkOut) {
            // Compter les chambres disponibles pour ce type
            $availableCount = $this->getAvailableRoomsCount(
                $hotelId, 
                $type->id, 
                $checkIn, 
                $checkOut
            );

            // Prix moyen pour ce type
            $avgPrice = Chambre::where('idHotel', $hotelId)
                ->where('type_chambre_id', $type->id)
                ->where('is_active', true)
                ->avg('prix_nuitee');

            return [
                'id' => $type->id,
                'name' => $type->nom,
                'image' => $type->image_path,
                'count' => $type->chambres_count,
                'available' => $availableCount,
                'price' => round($avgPrice ?? 0, 2)
            ];
        });

        return $typesChambres;
    }

    /**
     * 🏠 Obtenir toutes les chambres d'un hôtel avec leurs infos
     * 
     * @param int $hotelId
     * @param string|null $typeFilter
     * @param string|null $dateDebut
     * @param string|null $dateFin
     * @return Collection
     */
    public function getChambres(int $hotelId, ?string $typeFilter = null, ?string $dateDebut = null, ?string $dateFin = null): Collection
    {
        // 1. Calculate nights (with a fallback to 0 if dates are missing)
        $nights = 0;
        if ($dateDebut && $dateFin) {
            $nights = Carbon::parse($dateDebut)->diffInDays(Carbon::parse($dateFin));
        }

        $query = Chambre::where('idHotel', $hotelId)
            ->where('is_active', true)
            ->with(['typeChambre:id,nom','images:chambre_id,image_path'])
            ->orderBy('numero_chambre', 'asc');

        if ($typeFilter) {
            $query->whereHas('typeChambre', function ($q) use ($typeFilter) {
                $q->where('nom', $typeFilter);
            });
        }
        return $query->get()->map(function ($chambre) use ($dateDebut, $dateFin, $nights, $hotelId) {
            $isOccupied = false;
            $blockingReservation = null;

            if ($dateDebut && $dateFin) {
                $reservation = DB::table('reservations')
                    ->where('chambre_id', $chambre->chambre_id)
                    ->whereNotIn('statut', ['annulée', 'check-out'])
                    ->where(function ($q) use ($dateDebut, $dateFin) {
                        $q->where('date_debut', '<', $dateFin)
                          ->where('date_fin', '>', $dateDebut);
                    })
                    ->first();

                $isOccupied = $reservation !== null;
                $blockingReservation = $reservation;
            }

            $pricing = $this->pricingService->calculateForClientDirect(
                $chambre->prix_nuitee,
                $nights,
                'MA',
                $hotelId
            );
            $primaryImage = $chambre->images->firstWhere('is_principale', 1);
            // Si aucune image n'est marquée principale, on prend la toute première par défaut
            if (!$primaryImage) {
                $primaryImage = $chambre->images->first();
            }
            return [
                'id' => $chambre->chambre_id,
                'numero' => $chambre->numero_chambre,
                'type' => $chambre->typeChambre->nom,
                'image' => $primaryImage ? asset('storage/'.$primaryImage->image_path) : null,
                'prix_nuit' => (float) $chambre->prix_nuitee,
                'nights' => $nights,
                'prix' => [
                    'base_ht' => $pricing['prix']['base_ht'],
                    'tva' => $pricing['taxes']['tva']['montant'],
                    'taxe_sejour' => $pricing['taxes']['sejour']['montant'],
                    'total_ttc' => $pricing['prix']['total'],
                ],
                'capacite' => $chambre->capacite,
                'statut' => $chambre->statut,
                'is_available' => !$isOccupied,
                'blocking_reason' => $blockingReservation ? $blockingReservation->statut : null,
                'blocking_ref' => $blockingReservation ? $blockingReservation->reference : null,
            ];
        });
    }

    /**
     * 📋 Obtenir les réservations pour le calendrier
     * 
     * @param int $hotelId
     * @param string $dateDebut
     * @param string $dateFin
     * @param string|null $typeFilter
     * @return Collection
     */
    public function getReservations(
        int $hotelId, 
        string $dateDebut, 
        string $dateFin,
        ?string $typeFilter = null
    ): Collection {
        $query = Reservation::whereHas('chambre', function ($q) use ($hotelId, $typeFilter) {
                $q->where('idHotel', $hotelId);
                
                if ($typeFilter) {
                    $q->whereHas('typeChambre', function ($sub) use ($typeFilter) {
                        $sub->where('nom', $typeFilter);
                    });
                }
            })
            ->with(['chambre.typeChambre', 'client'])
            ->where(function ($q) use ($dateDebut, $dateFin) {
                $q->whereBetween('date_debut', [$dateDebut, $dateFin])
                  ->orWhereBetween('date_fin', [$dateDebut, $dateFin])
                  ->orWhere(function ($sub) use ($dateDebut, $dateFin) {
                      $sub->where('date_debut', '<=', $dateDebut)
                          ->where('date_fin', '>=', $dateFin);
                  });
            })
            ->whereNotIn('statut', ['annulée']);

        return $query->get()->map(function ($reservation) {
            return [
                'id' => $reservation->reservation_id,
                'chambre_id' => $reservation->chambre_id,
                'chambre_numero' => $reservation->chambre->numero_chambre,
                'client_nom' => $reservation->client ? 
                    $reservation->client->prenom . ' ' . $reservation->client->nom : 
                    'Client inconnu',
                'client_email' => $reservation->client->email ?? null,
                'client_telephone' => $reservation->client->telephone ?? null,
                'date_arrivee' => $reservation->date_debut->format('Y-m-d'),
                'date_depart' => $reservation->date_fin->format('Y-m-d'),
                'statut' => $reservation->statut,
                'nombre_personnes' => $reservation->nombre_personnes,
                'montant_total' => (float) $reservation->montant_ttc,
                'est_repondu' => false
            ];
        });
    }

    /**
     * 🆕 Créer une nouvelle réservation depuis le calendrier
     * 
     * @param int $hotelId
     * @param array $data
     * @return Reservation
     */
    public function createReservation(int $hotelId, array $data): Reservation
    {
        return DB::transaction(function () use ($hotelId, $data) {
            // 1. Vérifier que la chambre appartient à l'hôtel
            $chambre = Chambre::where('chambre_id', $data['chambre_id'])
                ->where('idHotel', $hotelId)
                ->firstOrFail();

            // 2. Vérifier disponibilité
           $this->verifierDisponibilite(
                $chambre->chambre_id,
                $data['reservation']['date_debut'],
                $data['reservation']['date_fin']
            );

            // 3. Gérer le client (nouveau ou existant)
            $client = $this->gererClient($data);

            // 4. Préparer les données de réservation
            $reservationData = [
                'chambre_id' => $chambre->chambre_id,
                'client' => [
                    'client_id' => $client->client_id,
                    'nom' => $client->nom,
                    'prenom' => $client->prenom,
                    'email' => $client->email,
                    'telephone' => $client->telephone,
                    'CNI' => $client->CNI ?? null,
                    'date_naissance' => $client->date_naissance ?? null,
                    'ville' => $client->ville ?? null,
                    'pays' => $client->pays ?? null,
                    'adresse' => $client->adresse ?? null,
                ],
                'reservation' => [
                    'date_debut' => $data['date_debut'],
                    'date_fin' => $data['date_fin'],
                    'nombre_personnes' => $data['nombre_adultes'] + ($data['nombre_enfants'] ?? 0),
                    'nombre_adultes' => $data['nombre_adultes'],
                    'nombre_enfants' => $data['nombre_enfants'] ?? 0,
                    'notes' => $data['notes'] ?? null,
                ],
                'services' => $data['services'] ?? [],
            ];

            // 5. Créer la réservation via le service existant
            $reservation = $this->reservationService->createInternalReservation($reservationData);

            // 6. Gérer le paiement et les changements de statut
            $this->handlePaymentAndStatus($reservation, $chambre, $data);

            return $reservation->fresh([
                'chambre.typeChambre',
                'client',
                'factures.paiements'
            ]);
        });
    }

    /**
     * 💰 Gérer le paiement et les changements de statut
     * 
     * @param Reservation $reservation
     * @param Chambre $chambre
     * @param array $data
     * @return void
     */
    private function handlePaymentAndStatus(Reservation $reservation, Chambre $chambre, array $data): void
    {
        $etatPaiement = $data['etat_paiement'] ?? 'Non payé';
        $methodePaiement = $data['methode_paiement'] ?? null;

        // Si paiement effectué (total ou acompte)
        if ($etatPaiement !== 'Non payé' && !empty($methodePaiement)) {
            $montantPaiement = $this->getMontantPaiement($etatPaiement, $reservation);
            
            if ($montantPaiement > 0) {
                // Enregistrer le paiement
                $this->reservationService->enregistrerPaiement(
                    $reservation->reservation_id,
                    $montantPaiement,
                    [
                        'methode' => $methodePaiement,
                        'transaction_ref' => 'CAL-' . now()->format('YmdHis'),
                    ]
                );
            }

            // Changer le statut de la réservation en "confirmée"
            $reservation->update([
                'statut' => 'confirmée',
                'date_confirmation' => now(),
            ]);

            // Changer le statut de la chambre en "réservée"
            $chambre->update([
                'statut' => 'reservee'
            ]);
        } else {
            // Pas de paiement : réservation reste en attente
            $reservation->update([
                'statut' => 'en_attente'
            ]);
        }
    }

    /**
     * 👥 Rechercher des clients existants
     * 
     * @param int $hotelId
     * @param string $search
     * @return Collection
     */
    public function searchClients(int $hotelId, string $search): Collection
    {
        return Client::whereHas('reservations.chambre', function ($q) use ($hotelId) {
                $q->where('idHotel', $hotelId);
            })
            ->where(function ($q) use ($search) {
                $q->where('nom', 'like', "%{$search}%")
                  ->orWhere('prenom', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('telephone', 'like', "%{$search}%");
            })
            ->limit(10)
            ->get()
            ->map(function ($client) {
                return [
                    'id' => $client->client_id,
                    'nom' => $client->nom,
                    'prenom' => $client->prenom,
                    'email' => $client->email,
                    'telephone' => $client->telephone,
                    'CNI' => $client->CNI ?? null,
                    'date_naissance' => $client->date_naissance ?? null,
                    'ville' => $client->ville ?? null,
                    'pays' => $client->pays ?? null,
                    'adresse' => $client->adresse ?? null,
                    'derniere_reservation' => $client->reservations()
                        ->latest()
                        ->first()
                        ?->date_debut
                        ?->format('Y-m-d')
                ];
            });
    }

    /**
     * 🔢 Compter les chambres disponibles pour un type
     * 
     * @param int $hotelId
     * @param int $typeChambreId
     * @param Carbon $checkIn
     * @param Carbon $checkOut
     * @return int
     */
    private function getAvailableRoomsCount(
        int $hotelId, 
        int $typeChambreId, 
        Carbon $checkIn, 
        Carbon $checkOut
    ): int {
        $totalChambres = Chambre::where('idHotel', $hotelId)
            ->where('type_chambre_id', $typeChambreId)
            ->where('is_active', true)
            ->count();

        // ✅ NOUVEAU CODE CORRECT - Utilise la même logique que getChambres()
        $chambresOccupees = Chambre::where('idHotel', $hotelId)
            ->where('type_chambre_id', $typeChambreId)
            ->where('is_active', true)
            ->whereHas('reservations', function ($q) use ($checkIn, $checkOut) {
                $q->whereNotIn('statut', ['annulée', 'check-out'])
                // ✅ Correction: utiliser la logique de chevauchement correcte
                ->where('date_debut', '<', $checkOut)
                ->where('date_fin', '>', $checkIn);
            })
            ->count();
        return max(0, $totalChambres - $chambresOccupees);
    }

    /**
     * ✅ Vérifier la disponibilité d'une chambre
     * 
     * @param int $chambreId
     * @param string $dateDebut
     * @param string $dateFin
     * @return void
     * @throws \Exception
     */
    private function verifierDisponibilite(int $chambreId, string $dateDebut, string $dateFin): void
    {
        $conflict = Reservation::where('chambre_id', $chambreId)
            ->whereNotIn('statut', ['annulée', 'check-out'])
            ->where(function ($q) use ($dateDebut, $dateFin) {
                $q->where('date_debut', '<', $dateFin)
                ->where('date_fin', '>', $dateDebut);
            })
            ->exists();

        if ($conflict) {
            throw new \Exception('Cette chambre n\'est pas disponible pour les dates sélectionnées');
        }
    }

    /**
     * 👤 Gérer le client (créer ou récupérer existant)
     * 
     * @param array $data
     * @return Client
     */
    private function gererClient(array $data): Client
{
    // Si client existant sélectionné
    if (!empty($data['client_id'])) {
        return Client::findOrFail($data['client_id']);
    }

    // ✅ Déterminer d'où viennent les données client
    $clientData = [
        'nom' => $data['nom'] ?? $data['client']['nom'] ?? null,
        'prenom' => $data['prenom'] ?? $data['client']['prenom'] ?? null,
        'email' => $data['email'] ?? $data['client']['email'] ?? null,
        'telephone' => $data['telephone'] ?? $data['client']['telephone'] ?? null,
        'CNI' => $data['CNI'] ?? $data['client']['CNI'] ?? null,
        'date_naissance' => $data['date_naissance'] ?? $data['client']['date_naissance'] ?? null,
        'ville' => $data['ville'] ?? $data['client']['ville'] ?? null,
        'pays' => $data['pays'] ?? $data['client']['pays'] ?? 'MA',
        'adresse' => $data['adresse'] ?? $data['client']['adresse'] ?? null,
    ];

    // Chercher par email (éviter les doublons)
    if (!empty($clientData['email'])) {
        $client = Client::where('email', $clientData['email'])->first();

        if ($client) {
            // Mettre à jour les infos
            $client->update($clientData);
            return $client;
        }
    }

    // Créer nouveau client
    return Client::create([
        ...$clientData,
        'type_client' => 'particulier',
    ]);
}

    /**
     * 💰 Calculer le montant du paiement selon l'état
     * 
     * @param string $etatPaiement
     * @param Reservation $reservation
     * @return float
     */
    private function getMontantPaiement(string $etatPaiement, Reservation $reservation): float
    {
        return match($etatPaiement) {
            'Payé' => (float) $reservation->montant_ttc,
            'Acompte' => (float) $reservation->montant_ttc * 0.3,
            default => 0,
        };
    }
}
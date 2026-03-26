<?php

namespace App\Services\Reservation;

use App\Models\{Reservation, Chambre, Facture};
use Carbon\Carbon;
use Illuminate\Support\Collection;
use App\Services\notification\NotificationService;
use App\Services\Facture\FacturePdfService;
use App\Services\Reservation\Helpers\PricingCalculatorService;
use App\Events\{ReservationConfirmed, ReservationCheckedOut};
use App\Jobs\SetRoomAvailableAfterCleaning;
use Illuminate\Support\Facades\{DB, Log};
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Service de réservation pour les hôtels
 * Gère le cycle de vie complet d'une réservation hôtelière
 */
class HotelReservationService extends BaseReservationService
{
    public function __construct(
        private readonly NotificationService $notificationService,
        private readonly PricingCalculatorService $pricingService,
        private readonly FacturePdfService $facturePdfService
    ) {}

    public function create(array $data): Reservation
    {
        $source = $data['source'] ?? 'interne';
        return match($source) {
            default => $this->createInternalReservation($data),
        };
    }

    public function list(int $hotelId, int $perPage = 15, array $filters = []): LengthAwarePaginator
    {
        $query = Reservation::whereHas('chambre', fn($q) => $q->where('idHotel', $hotelId))
            ->with($this->getReservationRelations());

        $this->applyFilters($query, $filters);

        return $query->orderByDesc('created_at')->paginate($perPage);
    }

    /**
     * Création d'une réservation via l'interface administrative
     */
    public function createInternalReservation(array $data): Reservation
    {
        return DB::transaction(function () use ($data) {
            $chambre = Chambre::findOrFail($data['chambre_id']);
            
            $reservationData = $this->prepareReservationData(
                $chambre,
                $data['client'],
                $data['reservation'],
                [
                    'source' => self::SOURCES['INTERNE'],
                    'mode_paiement' => self::MODES_PAIEMENT['SUR_PLACE'],
                    'is_agence' => false, 
                    'code_pays' => 'MA',
                ]
            );

            $reservation = Reservation::create($reservationData);
            $client = \App\Models\Client::find($reservationData['client_id']);
            if ($client) {
                $this->updateClientStatistics($client);
            }
            if (!empty($data['services'])) {
                $this->createReservationServices($reservation, $data['services']);
            }

            // ✅ CALCULER NOMBRE DE NUITS
            $dateDebut = Carbon::parse($data['reservation']['date_debut']);
            $dateFin = Carbon::parse($data['reservation']['date_fin']);
            $nuits = $dateDebut->diffInDays($dateFin) ?: 1;
            $prixParNuit = $reservationData['montant_ht'] / $nuits;

            // ✅ Création facture initiale avec detail_tarification
            $facture = $this->createFacture($reservation, $reservationData['montant_ttc'], 'provisoire', [
                'type_facture' => 'hotel',
                'montant_ht' => $reservationData['montant_ht'],
                'montant_tva' => $reservationData['montant_tva'],
                'taux_tva' => $reservationData['taux_tva'] ?? 0.10,
                'montant_taxe_sejour' => $reservationData['montant_taxe_sejour'] ?? 0,
                'statut' => 'impayée',
                
                // ✅ AJOUTER detail_tarification
                'detail_tarification' => [
                    'hebergement' => [
                        'montant_ht_hebergement' => $reservationData['montant_ht'],
                        'montant_tva_hebergement' => $reservationData['montant_tva'],
                        'nuits' => $nuits,
                        'prix_par_nuit' => $prixParNuit,
                        'chambre_id' => $chambre->idChambre,
                        'numero_chambre' => $chambre->numero_chambre,
                        'type_chambre' => $chambre->typeChambre->nom ?? 'Standard',
                        'date_debut' => $dateDebut->format('Y-m-d'),
                        'date_fin' => $dateFin->format('Y-m-d'),
                    ],
                    'services_extras' => [],  // ✅ Initialiser vide pour les services futurs
                ],
            ]);

            $this->refreshFacturePdf($facture);

            // Notification succès création
            $this->notificationService->send(
                $chambre->hotel->idUtilisateur,
                'Nouvelle Réservation',
                "Réservation {$reservation->reference} créée avec succès.",
                'success'
            );

            return $reservation->load($this->getReservationRelations());
        });
    }

    public function enregistrerPaiement(int $reservationId, float $montant, array $options = []): Reservation
    {
        return DB::transaction(function () use ($reservationId, $montant, $options) {
            $reservation = Reservation::with($this->getReservationRelations())->findOrFail($reservationId);
            $facture = $this->getActiveFacture($reservation) ?? throw new \Exception('Aucune facture active');

            $this->createPaiement($facture, $montant, [
                'methode' => $options['methode'] ?? $reservation->mode_paiement ?? self::MODES_PAIEMENT['ESPECES'],
                'transaction_ref' => $options['transaction_ref'] ?? $this->generateTransactionRef(),
            ]);

            $this->refreshFacturePdf($facture);

            $this->notificationService->send(
                $reservation->chambre->hotel->idUtilisateur,
                'Paiement Enregistré',
                "Paiement de {$montant} MAD reçu pour {$reservation->reference}.",
                'info'
            );

            return $reservation->fresh($this->getReservationRelations());
        });
    }

    public function getAvailableChambres(int $hotelId, array $filters = []): Collection
    {
        $checkIn  = Carbon::parse($filters['date_debut']);
        $checkOut = Carbon::parse($filters['date_fin']);
        $nights   = max(1, $checkIn->diffInDays($checkOut));

        $query = Chambre::where('idHotel', $hotelId)
            ->where('is_active', true)
            ->whereIn('statut', ['disponible', 'nettoyage', 'reservee', 'occupee'])
            // ✅ Exclure les chambres en maintenance uniquement
            ->where('statut', '!=', 'maintenance')
            ->when($filters['nombre_personnes'] ?? null, fn($q, $n) => $q->where('capacite', '>=', $n))
            ->when($filters['type_chambre'] ?? null, fn($q, $t) => $q->where('type_chambre_id', $t))
            ->whereDoesntHave('reservations', function ($q) use ($checkIn, $checkOut) {
                $q->whereNotIn('statut', ['annulée', 'check-out'])
                ->where(function ($sub) use ($checkIn, $checkOut) {
                    $sub->where('date_debut', '<', $checkOut)   // commence avant notre checkout
                        ->where('date_fin', '>', $checkIn);     // finit après notre checkin                                 [----new----]
                });
            })
            ->with(['typeChambre', 'equipements', 'images'])
            ->get();

        return $query->map(
            fn($chambre) => $this->formatChambreForDisplay($chambre, $checkIn, $checkOut, $nights, $hotelId)
        );
    }

    protected function handleConfirmation(Reservation $reservation): void
    {
        $reservation->update(['date_confirmation' => now()]);
        $reservation->chambre?->update(['statut' => 'reservee']);

        $facture = $this->ensureFactureExists($reservation);
        $facture->updateStatut();

        // Notification spécialisée
        $this->notificationService->notifyReservationConfirmed($reservation);

        event(new ReservationConfirmed($reservation, $facture, 'provisoire'));
    }

    protected function handleCheckIn(Reservation $reservation): void
    {
        $reservation->chambre?->update(['statut' => 'occupee']);
        $reservation->update(['date_checkin' => now()]);

        $this->ensureFactureExists($reservation)->updateStatut();
    }

    protected function handleCheckOut(Reservation $reservation): void
    {
        $chambre = $reservation->chambre;

        if ($chambre) {
            $chambre->update(['statut' => 'nettoyage']);
            SetRoomAvailableAfterCleaning::dispatch($chambre)
                ->delay(now()->addMinutes(self::CLEANING_DELAY_MINUTES));
        }

        $facture = $this->updateToFactureFinale($reservation);
        $this->refreshFacturePdf($facture);

        event(new ReservationCheckedOut($reservation, $facture, 'finale'));

        // Notification si solde dû
        $restant = $this->getMontantRestant($facture);
        if ($restant > 0) {
            $this->notificationService->send(
                $chambre->hotel->idUtilisateur,
                'Reliquat de Paiement',
                "Attention: {$restant} MAD restent à payer pour {$reservation->reference}.",
                'warning',
                null,
                ['reservation_id' => $reservation->id]
            );
        }
    }

    // --- Helpers Privés ---

    private function ensureFactureExists(Reservation $reservation): Facture
    {
        $facture = $this->getActiveFacture($reservation);
        if (!$facture) {
            $montant = $this->calculateTotalAmount($reservation->chambre, $reservation->date_debut, $reservation->date_fin);
            $facture = $this->createFacture($reservation, $montant, 'provisoire');
        }
        return $facture;
    }

    private function refreshFacturePdf(Facture $facture): void
    {
        $path = $this->facturePdfService->generateAndStore($facture);
        $facture->update(['pdf_path' => $path, 'pdf_generated_at' => now()]);
    }

    private function formatChambreForDisplay(Chambre $chambre, Carbon $in, Carbon $out, int $nights, int $hotelId): array
    {
        $pricing = $this->pricingService->calculateForClientDirect($chambre->prix_nuitee, $nights, 'MA', $hotelId);

        return [
            'chambre_id' => $chambre->chambre_id,
            'numero_chambre' => $chambre->numero_chambre,
            'type_chambre' => $chambre->typeChambre->only(['id', 'nom', 'description']),
            'capacite' => $chambre->capacite,
            'prix' => [
                'base_ht' => $pricing['prix']['base_ht'],
                'tva' => $pricing['taxes']['tva']['montant'],
                'taxe_sejour' => $pricing['taxes']['sejour']['montant'],
                'total_ttc' => $pricing['prix']['total'],
            ],
            'equipements' => $chambre->equipements->map->only(['id', 'nom']),
            'images' => $chambre->images->sortByDesc('is_principale')->map->only(['id', 'image_path', 'is_principale']),
            'check_in' => $in->format('Y-m-d'),
            'check_out' => $out->format('Y-m-d'),
        ];
    }
}
<?php

namespace App\Services\Reservation;

use App\Models\Reservation;
use App\Models\Chambre;
use App\Services\Reservation\Traits\{
    ManagesClients,
    ManagesPayments,
    ManagesFactures,
    ManagesReservationStatus
};
use App\Services\Reservation\Helpers\{
    ReservationCalculator,
    ReservationValidator
};
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Service de base pour les réservations
 * Contient toutes les fonctionnalités communes aux réservations Hotel et Agence
 */
abstract class BaseReservationService implements ReservationServiceInterface
{
    use ManagesClients,
        ManagesPayments,
        ManagesFactures,
        ManagesReservationStatus;

    /**
     * Pagination par défaut
     */
    protected const PAGINATION_PER_PAGE = 15;

    /**
     * Délai de nettoyage des chambres (en minutes)
     */
    protected const CLEANING_DELAY_MINUTES = 30;

    /**
     * Relations à charger pour une réservation
     * 
     * @return array
     */
    protected function getReservationRelations(): array
    {
        return [
            'chambre:chambre_id,numero_chambre,prix_nuitee,type_chambre_id,idHotel',
            'chambre.typeChambre:id,nom',
            
            // ✅ Charger TOUTES les colonnes nécessaires de factures
            'factures' => function ($query) {
                $query->select(
                    'facture_id',
                    'reservation_id',
                    'numero_facture',
                    'nature',
                    'statut',
                    'montant_total',
                    'montant_ht',
                    'montant_tva',
                    'montant_taxe_sejour',
                    'montant_frais_service',
                    'date_facture',
                    'currency'
                );
            },
            
            // ✅ Charger les paiements avec toutes les colonnes
            'paiements' => function ($query) {
                $query->select(
                    'paiement_id',
                    'paiements.facture_id',
                    'montant',
                    'methode',
                    'paiements.statut',
                    'date_paiement',
                    'transaction_ref'
                );
            },
            
            // ✅ Charger les services si présents
            'services.service' => function ($query) {
                $query->select(
                    'services_id',
                    'hotel_id',
                    'name',
                    'category_id',
                    'price',
                    'currency',
                    'per_person'
                );
            },
            
            'client:client_id,prenom,nom,email,telephone,adresse,ville,pays,date_naissance,CNI',
        ];
    }

    /**
     * Appliquer les filtres sur la requête
     * 
     * @param mixed $query
     * @param array $filters
     * @return void
     */
    protected function applyFilters($query, array $filters): void
    {
        // Filtre par statut
        if (!empty($filters['status']) && $filters['status'] !== 'Toutes') {
            $query->where('statut', $filters['status']);
        }

        // Recherche par client
        if (!empty($filters['search'])) {
            $searchTerm = $filters['search'];
            $query->whereHas('client', function($q) use ($searchTerm) {
                $q->where('nom', 'like', "%{$searchTerm}%")
                  ->orWhere('prenom', 'like', "%{$searchTerm}%")
                  ->orWhere('email', 'like', "%{$searchTerm}%")
                  ->orWhere('telephone', 'like', "%{$searchTerm}%");
            });
        }

        // Filtre par date de début
        if (!empty($filters['date_debut'])) {
            $query->whereDate('date_debut', '>=', $filters['date_debut']);
        }

        // Filtre par date de fin
        if (!empty($filters['date_fin'])) {
            $query->whereDate('date_fin', '<=', $filters['date_fin']);
        }

        // Filtre par chambre
        if (!empty($filters['chambre_id'])) {
            $query->where('chambre_id', $filters['chambre_id']);
        }

        // Filtre par source
        if (!empty($filters['source'])) {
            $query->where('source_reservation', $filters['source']);
        }
    }

    /**
     * Préparer les données de réservation
     * 
     * @param Chambre $chambre
     * @param array $clientData
     * @param array $reservationData
     * @param array $options
     * @return array
     */
protected function prepareReservationData(
    Chambre $chambre,
    array $clientData,
    array $reservationData,
    array $options = []
): array {
    $client = $this->findOrCreateClient($clientData);


    // ✅ Calculer les montants avec le système unifié
    $calculs = ReservationCalculator::calculateReservationTotal(
        $chambre,
        $reservationData['date_debut'],
        $reservationData['date_fin'],
        $options // Passer TOUS les options (is_agence, idAgence, code_pays, etc.)
    );
    return array_merge([
        'chambre_id' => $chambre->chambre_id,
        'client_id' => $client->client_id,
        'idAgence' => $options['idAgence'] ?? null,
        'date_debut' => $reservationData['date_debut'],
        'date_fin' => $reservationData['date_fin'],
        'nombre_personnes' => $reservationData['nombre_personnes'] ?? 1,
        'notes' => $reservationData['notes'] ?? null,
        'statut' => self::STATUTS['EN_ATTENTE'],
        'source_reservation' => $options['source'] ?? self::SOURCES['INTERNE'],
        'mode_paiement' => $options['mode_paiement'] ?? self::MODES_PAIEMENT['SUR_PLACE'],
    ], $calculs); // ✅ Fusionner avec les calculs dynamiques
}

    /**
     * Créer les services de réservation
     * 
     * @param Reservation $reservation
     * @param array $services
     * @return void
     */
    protected function createReservationServices(Reservation $reservation, array $services): void
    {
        if (empty($services)) {
            return;
        }

        foreach ($services as $service) {
            $reservation->services()->create([
                'service_id' => $service['service_id'],
                'quantity' => $service['quantity'] ?? 1,
                'unit_price' => $service['unit_price'],
                'total_price' => $service['total_price'] ?? ($service['unit_price'] * ($service['quantity'] ?? 1)),
                'service_date' => $service['service_date'] ?? now(),
                'service_time' => $service['service_time'] ?? null,
                'status' => $service['status'] ?? 'en_attente',
                'notes' => $service['notes'] ?? null,
            ]);
        }
    }

    /**
     * Mettre à jour le statut d'une réservation
     * 
     * @param int $reservationId
     * @param string $statut
     * @return Reservation
     */
    public function updateStatus(int $reservationId, string $statut): Reservation
    {
        return DB::transaction(function () use ($reservationId, $statut) {
            $reservation = Reservation::with($this->getReservationRelations())
                ->findOrFail($reservationId);

            // Vérifier si le changement de statut est autorisé
            if (!$this->canChangeStatus($reservation, $statut)) {
                throw new \Exception("Le changement de statut de '{$reservation->statut}' vers '{$statut}' n'est pas autorisé");
            }

            $oldStatus = $reservation->statut;
            $reservation->update(['statut' => $statut]);

            // Gérer le changement de statut
            $this->handleStatusChange($reservation, $statut);

            return $reservation->fresh($this->getReservationRelations());
        });
    }

    /**
     * Annuler une réservation
     * 
     * @param int $reservationId
     * @param string|null $raison
     * @return Reservation
     */
    public function cancel(int $reservationId, ?string $raison = null): Reservation
    {
        return DB::transaction(function () use ($reservationId, $raison) {
            $reservation = Reservation::with($this->getReservationRelations())
                ->findOrFail($reservationId);

            // Vérifier si la réservation peut être annulée
            if (!ReservationValidator::canCancel($reservation->date_debut)) {
                throw new \Exception('La réservation ne peut pas être annulée moins de 24h avant le début');
            }

            // Mettre à jour le statut
            $reservation->update([
                'statut' => self::STATUTS['ANNULEE'],
                'notes' => ($reservation->notes ?? '') . "\nAnnulation: " . ($raison ?? 'Non spécifiée'),
            ]);

            // Gérer l'annulation
            $this->handleCancellation($reservation);
            return $reservation->fresh($this->getReservationRelations());
        });
    }

    /**
     * Récupérer les statistiques d'une entité (hotel ou agence)
     * 
     * @param int $entityId
     * @param string $entityType (hotel ou agence)
     * @return array
     */
    protected function getStatistics(int $entityId, string $entityType = 'hotel'): array
    {
        $query = Reservation::query();

        if ($entityType === 'hotel') {
            $query->whereHas('chambre', function ($q) use ($entityId) {
                $q->where('idHotel', $entityId);
            });
        } else {
            $query->where('idAgence', $entityId);
        }

        return [
            'total' => $query->count(),
            'en_attente' => $query->clone()->where('statut', 'en_attente')->count(),
            'confirmees' => $query->clone()->where('statut', 'confirmée')->count(),
            'check_in' => $query->clone()->where('statut', 'check-in')->count(),
            'check_out' => $query->clone()->where('statut', 'check-out')->count(),
            'annulees' => $query->clone()->where('statut', 'annulée')->count(),
            'revenu_total' => $query->clone()->sum('montant_ttc'),
            'revenu_mois' => $query->clone()
                ->whereMonth('created_at', now()->month)
                ->sum('montant_ttc'),
        ];
    }
}

<?php

namespace App\Services\Reservation;

use App\Models\Reservation;
use App\Models\Client;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Interface pour les services de réservation
 * Définit le contrat que tous les services de réservation doivent respecter
 */
interface ReservationServiceInterface
{
    /**
     * Créer une nouvelle réservation
     * 
     * @param array $data
     * @return Reservation
     */
    public function create(array $data): Reservation|array;

    /**
     * Lister les réservations avec pagination et filtres
     * 
     * @param int $entityId (hotelId ou agenceId)
     * @param int $perPage
     * @param array $filters
     * @return LengthAwarePaginator
     */
    public function list(int $entityId, int $perPage = 15, array $filters = []): LengthAwarePaginator;

    /**
     * Mettre à jour le statut d'une réservation
     * 
     * @param int $reservationId
     * @param string $statut
     * @return Reservation
     */
    public function updateStatus(int $reservationId, string $statut): Reservation;

    /**
     * Enregistrer un paiement
     * 
     * @param int $reservationId
     * @param float $montant
     * @param array $options
     * @return Reservation
     */
    public function enregistrerPaiement(int $reservationId, float $montant, array $options = []): Reservation;

    /**
     * Récupérer les chambres disponibles
     * 
     * @param int $entityId
     * @param array $filters
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getAvailableChambres(int $entityId, array $filters = []);

    /**
     * Annuler une réservation
     * 
     * @param int $reservationId
     * @param string|null $raison
     * @return Reservation
     */
    public function cancel(int $reservationId, ?string $raison = null): Reservation;
}

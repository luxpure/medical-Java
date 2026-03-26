<?php

namespace App\Services\Reservation\Traits;

use App\Models\Reservation;
use App\Models\Chambre;
use Illuminate\Support\Facades\Log;

/**
 * Trait pour la gestion des statuts de réservation
 * Utilisé par tous les services de réservation
 */
trait ManagesReservationStatus
{
    /**
     * Constantes de statuts
     */
    protected const STATUTS = [
        'EN_ATTENTE' => 'en_attente',
        'CONFIRMEE' => 'confirmée',
        'CHECK_IN' => 'check-in',
        'CHECK_OUT' => 'check-out',
        'ANNULEE' => 'annulée',
    ];

    /**
     * Constantes de sources
     */
    protected const SOURCES = [
        'INTERNE' => 'interne',
        'SITE_WEB' => 'site_web',
        'AGENCE' => 'agence',
    ];

    /**
     * Constantes de modes de paiement
     */
    protected const MODES_PAIEMENT = [
        'SUR_PLACE' => 'sur_place',
        'EN_LIGNE' => 'en_ligne',
        'AGENCE' => 'agence',
        'ESPECES' => 'espèces',
        'CARTE' => 'carte',
        'VIREMENT' => 'virement',
        'STRIPE' => 'stripe',
    ];

    /**
     * Gérer le changement de statut
     * 
     * @param Reservation $reservation
     * @param string $statut
     * @return void
     */
    protected function handleStatusChange(Reservation $reservation, string $statut): void
    {
        match ($statut) {
            self::STATUTS['CONFIRMEE'] => $this->handleConfirmation($reservation),
            self::STATUTS['CHECK_IN'] => $this->handleCheckIn($reservation),
            self::STATUTS['CHECK_OUT'] => $this->handleCheckOut($reservation),
            self::STATUTS['ANNULEE'] => $this->handleCancellation($reservation),
            default => null,
        };
    }

    /**
     * Gérer la confirmation
     * Méthode abstraite - à implémenter dans les services spécifiques
     * 
     * @param Reservation $reservation
     * @return void
     */
    abstract protected function handleConfirmation(Reservation $reservation): void;

    /**
     * Gérer le check-in
     * Méthode abstraite - à implémenter dans les services spécifiques
     * 
     * @param Reservation $reservation
     * @return void
     */
    abstract protected function handleCheckIn(Reservation $reservation): void;

    /**
     * Gérer le check-out
     * Méthode abstraite - à implémenter dans les services spécifiques
     * 
     * @param Reservation $reservation
     * @return void
     */
    abstract protected function handleCheckOut(Reservation $reservation): void;

    /**
     * Gérer l'annulation
     * 
     * @param Reservation $reservation
     * @return void
     */
    protected function handleCancellation(Reservation $reservation): void
    {
        $chambre = $reservation->chambre;
        
        if ($chambre) {
            $chambre->update(['statut' => 'disponible']);
        }

        // Annuler les factures provisoires
        $reservation->factures()
            ->where('nature', 'provisoire')
            ->update(['statut' => 'annulée']);
    }

    /**
     * Mettre à jour le statut d'une chambre
     * 
     * @param Chambre|null $chambre
     * @param string $statut
     * @return void
     */
    protected function updateChambreStatus(?Chambre $chambre, string $statut): void
    {
        if (!$chambre) {
            return;
        }

        $chambre->update(['statut' => $statut]);
    }

    /**
     * Vérifier si une réservation peut changer de statut
     * 
     * @param Reservation $reservation
     * @param string $newStatut
     * @return bool
     */
    protected function canChangeStatus(Reservation $reservation, string $newStatut): bool
    {
        $currentStatut = $reservation->statut;

        // Transitions autorisées
        $allowedTransitions = [
            'en_attente' => ['confirmée', 'annulée'],
            'confirmée' => ['check-in', 'annulée'],
            'check-in' => ['check-out'],
            'check-out' => [],
            'annulée' => [],
        ];

        return in_array($newStatut, $allowedTransitions[$currentStatut] ?? []);
    }

    /**
     * Valider le statut
     * 
     * @param string $statut
     * @return bool
     */
    protected function isValidStatus(string $statut): bool
    {
        return in_array($statut, self::STATUTS);
    }
}

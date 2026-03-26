<?php

namespace App\Services\Reservation\Helpers;

use App\Models\Chambre;
use Carbon\Carbon;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

/**
 * Helper pour la validation des données de réservation
 */
class ReservationValidator
{
    /**
     * Valider les données de réservation de base
     * 
     * @param array $data
     * @return array
     * @throws ValidationException
     */
    public static function validateReservationData(array $data): array
    {
        return Validator::make($data, [
            'chambre_id' => 'required|exists:chambres,chambre_id',
            'date_debut' => 'required|date|after_or_equal:today',
            'date_fin' => 'required|date|after:date_debut',
            'nombre_personnes' => 'required|integer|min:1|max:10',
            'notes' => 'nullable|string|max:1000',
        ], [
            'chambre_id.required' => 'La chambre est obligatoire',
            'chambre_id.exists' => 'La chambre sélectionnée n\'existe pas',
            'date_debut.required' => 'La date de début est obligatoire',
            'date_debut.after_or_equal' => 'La date de début doit être aujourd\'hui ou après',
            'date_fin.required' => 'La date de fin est obligatoire',
            'date_fin.after' => 'La date de fin doit être après la date de début',
            'nombre_personnes.required' => 'Le nombre de personnes est obligatoire',
            'nombre_personnes.min' => 'Le nombre de personnes doit être au moins 1',
            'nombre_personnes.max' => 'Le nombre de personnes ne peut pas dépasser 10',
        ])->validate();
    }

    /**
     * Vérifier la disponibilité d'une chambre
     * 
     * @param int $chambreId
     * @param string $dateDebut
     * @param string $dateFin
     * @return bool
     */
    public static function checkChambreAvailability(
        int $chambreId,
        string $dateDebut,
        string $dateFin
    ): bool {
        $chambre = Chambre::find($chambreId);

        if (!$chambre || $chambre->statut !== 'disponible') {
            return false;
        }

        // Vérifier les réservations existantes
        $hasConflict = $chambre->reservations()
            ->whereNotIn('statut', ['annulée', 'check-out'])
            ->where(function ($query) use ($dateDebut, $dateFin) {
                $query->whereBetween('date_debut', [$dateDebut, $dateFin])
                    ->orWhereBetween('date_fin', [$dateDebut, $dateFin])
                    ->orWhere(function ($q) use ($dateDebut, $dateFin) {
                        $q->where('date_debut', '<=', $dateDebut)
                          ->where('date_fin', '>=', $dateFin);
                    });
            })
            ->exists();

        return !$hasConflict;
    }

    /**
     * Valider les dates de réservation
     * 
     * @param string $dateDebut
     * @param string $dateFin
     * @return bool
     */
    public static function validateDates(string $dateDebut, string $dateFin): bool
    {
        $debut = Carbon::parse($dateDebut);
        $fin = Carbon::parse($dateFin);
        $now = Carbon::now();

        // La date de début doit être aujourd'hui ou dans le futur
        if ($debut->lt($now->startOfDay())) {
            return false;
        }

        // La date de fin doit être après la date de début
        if ($fin->lte($debut)) {
            return false;
        }

        // Durée maximale de 30 jours
        if ($debut->diffInDays($fin) > 30) {
            return false;
        }

        return true;
    }

    /**
     * Valider la capacité de la chambre
     * 
     * @param Chambre $chambre
     * @param int $nombrePersonnes
     * @return bool
     */
    public static function validateCapacity(Chambre $chambre, int $nombrePersonnes): bool
    {
        $capaciteMax = $chambre->typeChambre->capacite_max ?? 2;
        return $nombrePersonnes <= $capaciteMax;
    }

    /**
     * Valider les services supplémentaires
     * 
     * @param array $services
     * @return array
     * @throws ValidationException
     */
    public static function validateServices(array $services): array
    {
        return Validator::make(['services' => $services], [
            'services' => 'array',
            'services.*.service_id' => 'required|exists:services,service_id',
            'services.*.quantity' => 'required|integer|min:1',
            'services.*.unit_price' => 'required|numeric|min:0',
            'services.*.service_date' => 'nullable|date',
        ])->validate()['services'];
    }

    /**
     * Vérifier si une réservation peut être annulée
     * 
     * @param string $dateDebut
     * @param int $heuresAvant
     * @return bool
     */
    public static function canCancel(string $dateDebut, int $heuresAvant = 24): bool
    {
        $debut = Carbon::parse($dateDebut);
        $now = Carbon::now();

        return $now->diffInHours($debut, false) >= $heuresAvant;
    }

    /**
     * Valider les données de paiement
     * 
     * @param array $data
     * @return array
     * @throws ValidationException
     */
    public static function validatePaymentData(array $data): array
    {
        return Validator::make($data, [
            'amount' => 'required|numeric|min:1',
            'payment_method' => 'required|string|in:stripe,card,cash,bank_transfer',
            'payment_intent_id' => 'required_if:payment_method,stripe|string',
            'currency' => 'nullable|string|size:3',
        ])->validate();
    }
}

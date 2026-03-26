<?php

namespace App\Services\Reservation\Traits;

use App\Models\Client;
use Illuminate\Support\Facades\Log;

/**
 * Trait pour la gestion des clients
 * Utilisé par tous les services de réservation
 */
trait ManagesClients
{
    /**
     * Trouver ou créer un client
     * 
     * @param array $data
     * @return Client
     */
    protected function findOrCreateClient(array $data): Client
    {
        $client = Client::updateOrCreate(
            ['email' => $data['email']], // Clé de recherche
            [
                'agence_id' => $data['agence_id'] ?? null,
                'prenom' => $data['prenom'],
                'nom' => $data['nom'],
                'telephone' => $data['telephone'],
                'nationalite' => $data['nationalite'] ?? 'MA',
                'date_naissance' => $data['date_naissance'] ?? null,
                'CNI' => $data['CNI'] ?? null,
                'type_document' => $data['type_document'] ?? 'CNI',
                'adresse' => $data['adresse'] ?? null,
                'ville' => $data['ville'] ?? null,
                'pays' => $data['pays'] ?? 'Maroc',
                'preferences' => $data['preferences'] ?? null,
                'notes' => $data['notes'] ?? null,
                'statut' => 'actif',
            ]
        );
        return $client;
    }

    /**
     * Mettre à jour les statistiques du client
     * 
     * @param Client $client
     * @return void
     */
    protected function updateClientStatistics(Client $client): void
    {
        // ✅ Recalculer total_reservations depuis la vraie table (toutes réservations non annulées)
        $total = \App\Models\Reservation::where('client_id', $client->client_id)
            ->whereNotIn('statut', ['annulée'])
            ->count();

        $client->update([
            'total_reservations' => $total,
            'derniere_reservation' => now(),
        ]);
    }

    /**
     * Valider les données du client
     * 
     * @param array $data
     * @return array
     * @throws \Illuminate\Validation\ValidationException
     */
    protected function validateClientData(array $data): array
    {
        return validator($data, [
            'email' => 'required|email|max:255',
            'prenom' => 'required|string|max:100',
            'nom' => 'required|string|max:100',
            'telephone' => 'required|string|max:20',
            'nationalite' => 'nullable|string|size:2',
            'date_naissance' => 'nullable|date|before:today',
            'CNI' => 'nullable|string|max:50',
            'type_document' => 'nullable|in:CNI,Passeport,Permis',
        ])->validate();
    }

    /**
     * Nettoyer les données du client
     * 
     * @param array $data
     * @return array
     */
    protected function sanitizeClientData(array $data): array
    {
        return [
            'email' => strtolower(trim($data['email'])),
            'prenom' => ucfirst(strtolower(trim($data['prenom']))),
            'nom' => strtoupper(trim($data['nom'])),
            'telephone' => preg_replace('/[^0-9+]/', '', $data['telephone']),
            'nationalite' => strtoupper($data['nationalite'] ?? 'MA'),
            'date_naissance' => $data['date_naissance'] ?? null,
            'CNI' => strtoupper($data['CNI'] ?? ''),
            'type_document' => $data['type_document'] ?? 'CNI',
            'adresse' => $data['adresse'] ?? null,
            'ville' => $data['ville'] ?? null,
            'pays' => $data['pays'] ?? 'Maroc',
            'preferences' => $data['preferences'] ?? null,
            'notes' => $data['notes'] ?? null,
            'agence_id' => $data['agence_id'] ?? null,
        ];
    }
}

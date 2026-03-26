<?php

namespace App\Services\Reservation\Contracts;

use App\Models\Client;

/**
 * Interface pour la gestion des clients
 */
interface ClientManagerInterface
{
    /**
     * Trouver ou créer un client
     * 
     * @param array $data
     * @return Client
     */
    public function findOrCreate(array $data): Client;

    /**
     * Mettre à jour les statistiques du client
     * 
     * @param Client $client
     * @return void
     */
    public function updateStatistics(Client $client): void;

    /**
     * Valider les données du client
     * 
     * @param array $data
     * @return bool
     */
    public function validate(array $data): bool;
}

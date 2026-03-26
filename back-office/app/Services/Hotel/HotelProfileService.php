<?php

namespace App\Services\Hotel;

use App\Models\Hotel;
use App\Models\User;
use App\Models\Equipement;
use App\Models\Service;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class HotelProfileService
{
    /**
     * Crée ou met à jour les infos d'un hôtel lié à un utilisateur.
     */
    public function saveHotelInfo(User $user, array $data): Hotel
    {
        return DB::transaction(function () use ($user, $data) {
            $hotel = Hotel::updateOrCreate(
                ['idUtilisateur' => $user->idUtilisateur],
                $this->extractHotelData($data)
            );

            $this->syncRelations($hotel, $data);
            $this->handleImages($hotel, $data['images'] ?? []);

            return $hotel->load(['equipements', 'services', 'images']);
        });
    }

    /**
     * Met à jour un hôtel existant.
     */
    public function updateHotelInfo($hotelId, array $data): Hotel
    {
        return DB::transaction(function () use ($hotelId, $data) {
            $hotel = Hotel::findOrFail($hotelId);
            
            $hotel->update($this->extractAllHotelData($data));
            $this->syncRelations($hotel, $data);

            return $hotel->load(['equipements', 'services', 'images']);
        });
    }

    /**
     * Récupère tous les équipements.
     */
    public function getEquipements(): array
    {
        return Equipement::orderBy('nom')->get()->toArray();
    }

    /**
     * Récupère tous les services.
     */
    public function getServices(): array
    {
        return Service::orderBy('nom')->get()->toArray();
    }

    /**
     * Récupère les statistiques de complétion du profil.
     */
    public function getCompletionStats(int $hotelId): array
    {
        $hotel = Hotel::findOrFail($hotelId);

        $criticalFields = [
            'raison_sociale', 'registre_commerce', 'identifiant_fiscal', 'numero_tva',
            'site_web', 'fax', 'latitude', 'longitude', 'prix_public',
            'check_in_time', 'check_out_time', 'delai_annulation_gratuite',
            'categorie', 'nombre_chambres_total', 'nombre_etages', 'annee_construction',
            'animaux_acceptes', 'frais_animaux', 'conditions_generales',
            'delai_paiement_hotel', 'modalites_paiement'
        ];

        $filledFields = collect($criticalFields)->filter(function($field) use ($hotel) {
            return !empty($hotel->$field);
        })->count();

        $percentage = round(($filledFields / count($criticalFields)) * 100);

        return [
            'completion_percentage' => $percentage,
            'filled_fields' => $filledFields,
            'total_fields' => count($criticalFields),
            'missing_fields' => collect($criticalFields)->filter(function($field) use ($hotel) {
                return empty($hotel->$field);
            })->values()->toArray()
        ];
    }

    /* ==================================================
     * MÉTHODES PRIVÉES
     * ================================================== */

    /**
     * Extrait tous les champs de l'hôtel (anciens + nouveaux).
     */
    private function extractAllHotelData(array $data): array
    {
        $allFields = [
            // Champs existants
            'nom', 'description', 'email', 'ville', 'pays', 
            'adresse', 'telephone', 'etoiles', 'slug',
            
            // Nouveaux champs complémentaires
            'raison_sociale', 'registre_commerce', 'identifiant_fiscal', 'numero_tva',
            'site_web', 'fax', 'latitude', 'longitude', 'prix_public',
            'check_in_time', 'check_out_time', 'delai_annulation_gratuite',
            'categorie', 'nombre_chambres_total', 'nombre_etages', 'annee_construction',
            'animaux_acceptes', 'frais_animaux', 'conditions_generales',
            'delai_paiement_hotel', 'modalites_paiement'
        ];

        $hotelData = [];

        foreach ($allFields as $field) {
            if (array_key_exists($field, $data)) {
                $hotelData[$field] = $this->formatFieldValue($field, $data[$field]);
            }
        }

        return $hotelData;
    }

    /**
     * Formate la valeur d'un champ selon son type.
     */
    private function formatFieldValue(string $field, $value)
    {
        if ($value === null || $value === '') {
            return null;
        }

        switch ($field) {
            case 'animaux_acceptes':
                return (bool)$value;
            
            case 'frais_animaux':
            case 'prix_public':
            case 'latitude':
            case 'longitude':
                return is_numeric($value) ? $value : null;
            
            case 'nombre_chambres_total':
            case 'nombre_etages':
            case 'delai_paiement_hotel':
            case 'delai_annulation_gratuite':
            case 'annee_construction':
                return is_numeric($value) ? (int)$value : null;
            
            case 'check_in_time':
            case 'check_out_time':
                return $this->formatTime($value);
            
            case 'modalites_paiement':
                return is_array($value) ? $value : (json_decode($value, true) ?? []);
            
            case 'categorie':
                return in_array($value, ['economique', 'standard', 'superieur', 'luxe']) 
                    ? $value 
                    : 'standard';
            
            default:
                return $value;
        }
    }

    /**
     * Extrait uniquement les champs principaux de l'hôtel (pour saveHotelInfo).
     */
    private function extractHotelData(array $data): array
    {
        return [
            'nom' => $data['nom'] ?? null,
            'description' => $data['description'] ?? null,
            'email' => $data['email'] ?? null,
            'ville' => $data['ville'] ?? null,
            'pays' => $data['pays'] ?? null,
            'adresse' => $data['adresse'] ?? null,
            'telephone' => $data['telephone'] ?? null,
            'etoiles' => $data['etoiles'] ?? null,
        ];
    }

    /**
     * Synchronise les relations de l'hôtel.
     */
    private function syncRelations(Hotel $hotel, array $data): void
    {
        if (isset($data['services'])) {
            $hotel->services()->sync($data['services']);
        }

        if (isset($data['equipements'])) {
            $hotel->equipements()->sync($data['equipements']);
        }

        // Si animaux non acceptés, supprimer les frais
        if (isset($data['animaux_acceptes']) && !$data['animaux_acceptes']) {
            $hotel->update(['frais_animaux' => null]);
        }
    }

    /**
     * Gère les images de l'hôtel.
     */
    private function handleImages(Hotel $hotel, array $images): void
    {
        if (empty($images)) {
            return;
        }

        $imageIds = collect($images)->pluck('id')->filter()->toArray();
        $hotel->images()->whereNotIn('id', $imageIds)->delete();

        $updates = [];
        $creates = [];

        foreach ($images as $img) {
            if (isset($img['id'])) {
                $updates[] = $img;
            } else {
                $creates[] = $img;
            }
        }

        foreach ($updates as $img) {
            $hotel->images()->where('id', $img['id'])->update([
                'image_path' => $img['image_path'] ?? null,
                'is_primary' => $img['is_primary'] ?? false,
            ]);
        }

        if (!empty($creates)) {
            $hotel->images()->createMany($creates);
        }
    }

    /**
     * Formate les heures au format MySQL.
     */
    private function formatTime($time)
    {
        if (preg_match('/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/', $time)) {
            return $time . ':00';
        }
        return null;
    }
}
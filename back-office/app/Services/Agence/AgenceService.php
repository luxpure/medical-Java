<?php

namespace App\Services\Agence;

use App\Models\AgencePartenaire;
use App\Models\DocumentAgence;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\UploadedFile;

class AgenceService
{
    private FileStorageService $FileStorageService;

    public function __construct()
    {
        $this->FileStorageService = new FileStorageService();
    }

    public function userHasAgence(User $user): bool
    {
        return $user->agencePartenaire()->exists();
    }

    public function createAgenceWithDocuments(array $validatedData, User $user): AgencePartenaire
    {
        return DB::transaction(function () use ($validatedData, $user) {
            // Upload du logo si présent
            if (isset($validatedData['logo'])) {
                $logoPath = $validatedData['logo']->store('agences/logos', 'public');
                $validatedData['logo_url'] = Storage::url($logoPath);
            }

            // Créer l'agence
            $validatedData['idUtilisateur'] = $user->idUtilisateur;
            $agence = AgencePartenaire::create($validatedData);

            // Traiter les documents si présents
            if (isset($validatedData['documents'])) {
                $this->processDocuments($agence->idAgence, $validatedData['documents']);
            }

            // Mettre à jour le statut de l'utilisateur
            $user->update(['status' => 'en_attente']);

            return $agence->load('documents');
        });
    }

    private function processDocuments(int $agenceId, array $documents): void
    {
        foreach ($documents as $index => $documentData) {
            $file = $documentData['file'];
            
            // Générer un nom de fichier unique
            $fileName = time() . '_' . $index . '_' . $file->getClientOriginalName();
            $filePath = $file->storeAs('agences/documents/' . $agenceId, $fileName, 'public');
            
            // Créer l'entrée dans la base de données
            DocumentAgence::create([
                'idAgence' => $agenceId,
                'type_document' => $documentData['type_document'],
                'nom_document' => $documentData['nom_document'],
                'fichier_url' => Storage::url($filePath),
                'date_emission' => $documentData['date_emission'] ?? null,
                'date_expiration' => $documentData['date_expiration'] ?? null,
                'statut_validation' => 'en_attente',
            ]);
        }
    }

    public function getUserAgenceWithDocuments(User $user): ?AgencePartenaire
    {
        return $user->agencePartenaire()->with('documents')->first();
    }


    /**
     * Met à jour les informations de l'agence avec gestion optimisée
     */
    public function updateAgenceInfo(array $validatedData, User $user): AgencePartenaire
    {
        return DB::transaction(function () use ($validatedData, $user) {
            // Récupérer l'agence de l'utilisateur
            $agence = $this->getUserAgenceWithDocuments($user);
            
            if (!$agence) {
                throw new \Exception('Aucune agence trouvée pour cet utilisateur.');
            }

            // Préparer les données pour la mise à jour
            $updateData = $this->prepareUpdateData($validatedData, $agence);

            // Mettre à jour l'agence
            $agence->update($updateData);

            // Rafraîchir les relations
            $agence->load('documents');

            return $agence;
        });
    }

        /**
     * Prépare les données pour la mise à jour avec gestion du logo
     */
    private function prepareUpdateData(array $data, AgencePartenaire $agence): array
    {
        $updateData = [];

        // Champs autorisés pour la mise à jour
        $allowedFields = [
            'nom_commercial',
            'raison_sociale', 
            'siret_ou_license',
            'type_agence',
            'adresse_siege',
            'ville',
            'code_postal',
            'pays',
            'telephone',
            'email_commercial',
            'site_web',
            'description',
            'nombre_employes'
        ];

        // Filtrer et nettoyer les données
        foreach ($allowedFields as $field) {
            if (array_key_exists($field, $data) && $data[$field] !== $agence->$field) {
                $updateData[$field] = $data[$field];
            }
        }

        // Gestion spéciale du logo
        if (isset($data['logo']) && $data['logo'] instanceof UploadedFile) {
            $updateData['logo_url'] = $this->handleLogoUpdate($data['logo'], $agence);
        }

        // Gestion de la suppression du logo
        if (isset($data['remove_logo']) && $data['remove_logo'] === true) {
            $this->deleteOldLogo($agence->logo_url);
            $updateData['logo_url'] = null;
        }

        return $updateData;
    }

    /**
     * Gère la mise à jour du logo
     */
    private function handleLogoUpdate(UploadedFile $logo, AgencePartenaire $agence): string
    {
        // Supprimer l'ancien logo s'il existe
        $this->deleteOldLogo($agence->logo_url);

        // Stocker le nouveau logo
        return $this->FileStorageService->storeLogo($logo);
    }

    /**
     * Supprime l'ancien logo du storage
     */
    private function deleteOldLogo(?string $logoUrl): void
    {
        if (!$logoUrl) {
            return;
        }

        try {
            // Extraire le chemin du fichier depuis l'URL
            $path = str_replace('/storage/', '', parse_url($logoUrl, PHP_URL_PATH));
            
            if (Storage::disk('public')->exists($path)) {
                Storage::disk('public')->delete($path);
            }
        } catch (\Exception $e) {
            \Log::warning('Impossible de supprimer l\'ancien logo', [
                'logo_url' => $logoUrl,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Valide les données avant mise à jour
     */
    public function validateUpdateData(array $data): array
    {
        $rules = [
            'nom_commercial' => 'sometimes|required|string|max:255',
            'raison_sociale' => 'sometimes|nullable|string|max:200',
            'siret_ou_license' => 'sometimes|nullable|string|max:50',
            'type_agence' => 'sometimes|required|in:tour_operator,agence_detaillant,OTA,DMC',
            'adresse_siege' => 'sometimes|required|string',
            'ville' => 'sometimes|required|string|max:100',
            'code_postal' => 'sometimes|nullable|string|max:20',
            'pays' => 'sometimes|required|string|max:100',
            'telephone' => 'sometimes|required|string|max:255',
            'email_commercial' => 'sometimes|nullable|email|max:150',
            'site_web' => 'sometimes|nullable|url|max:200',
            'logo' => 'sometimes|image|mimes:jpeg,png,jpg,gif|max:2048',
            'description' => 'sometimes|nullable|string',
            'nombre_employes' => 'sometimes|nullable|integer|min:1',
            'remove_logo' => 'sometimes|boolean'
        ];

        $validator = validator($data, $rules);

        if ($validator->fails()) {
            throw new \Illuminate\Validation\ValidationException($validator);
        }

        return $validator->validated();
    }
}
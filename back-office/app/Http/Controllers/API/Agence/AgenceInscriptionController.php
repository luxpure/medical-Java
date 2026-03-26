<?php

namespace App\Http\Controllers\API\Agence;

use App\Http\Controllers\Controller;
use App\Http\Requests\Agence\CompleteAgenceInfoRequest;
use App\Services\Agence\AgenceService;
use App\Http\Requests\Agence\ValidateAgenceStepRequest;
use App\Http\Requests\Agence\UpdateAgenceInfoRequest;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AgenceInscriptionController extends Controller
{
    use ApiResponse;

    public function __construct(private AgenceService $agenceService) {}

    /**
     * Soumission complète des informations de l'agence
     */
    public function completeInfo(CompleteAgenceInfoRequest $request): JsonResponse
    {
        $user = $request->user();

        if ($this->agenceService->userHasAgence($user)) {
            return $this->error('Vous avez déjà complété vos informations.', 400);
        }

        try {
            $agence = $this->agenceService->createAgenceWithDocuments(
                $request->validated(), 
                $user
            );

            return $this->success([
                'agence' => $agence
            ], 'Informations enregistrées avec succès. Votre profil est en cours de validation.');

        } catch (\Exception $e) {
            return $this->error('Une erreur est survenue lors de la création de votre agence.', 500);
        }
    }

    /**
     * Validation d'une étape spécifique
     */
    public function validateStep(ValidateAgenceStepRequest $request, int $step): JsonResponse
    {
        try {
            // La validation est déjà faite dans ValidateAgenceStepRequest
            return $this->success([], 'Étape validée avec succès');

        } catch (\Exception $e) {
            return $this->error('Une erreur est survenue lors de la validation.', 500);
        }
    }

    /**
     * Récupération des informations de l'agence
     */
    public function getAgenceInfo(Request $request): JsonResponse
    {
        $user = $request->user();
        $agence = $this->agenceService->getUserAgenceWithDocuments($user);

        if (!$agence) {
            return $this->error('Aucune agence trouvée pour cet utilisateur.', 404);
        }

        return $this->success($agence);
    }

    /**
     * Mise à jour des informations de l'agence
     */
    public function updateAgenceInfo(UpdateAgenceInfoRequest $request): JsonResponse
    {
        $user = $request->user();

        try {
            // Valider et préparer les données
            $validatedData = $this->agenceService->validateUpdateData($request->all());

            // Mettre à jour l'agence
            $agence = $this->agenceService->updateAgenceInfo($validatedData, $user);

            return $this->success([
                'agence' => $agence
            ], 'Informations mises à jour avec succès.');

        } catch (\Illuminate\Validation\ValidationException $e) {
            return $this->error('Données invalides', 422, $e->errors());
            
        } catch (\Exception $e) {
            return $this->error(
                'Une erreur est survenue lors de la mise à jour de vos informations.', 
                500
            );
        }
    }

    /**
     * Mise à jour partielle d'un champ spécifique
     */
    public function patchAgenceInfo(Request $request): JsonResponse
    {
        $user = $request->user();

        try {
            $validatedData = $this->agenceService->validateUpdateData($request->all());
            $agence = $this->agenceService->updateAgenceInfo($validatedData, $user);

            return $this->success([
                'agence' => $agence
            ], 'Information mise à jour avec succès.');

        } catch (\Exception $e) {
            return $this->error('Erreur lors de la mise à jour', 500);
        }
    }
}
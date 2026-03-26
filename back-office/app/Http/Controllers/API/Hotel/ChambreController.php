<?php

namespace App\Http\Controllers\API\Hotel;

use App\Http\Controllers\Controller;
use App\Http\Requests\Hotel\StoreChambreRequest;
use App\Http\Requests\Hotel\UpdateChambreRequest;
use App\Http\Resources\Hotel\ChambreResource;
use App\Services\Hotel\ChambreService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ChambreController extends Controller
{
    public function __construct(
        private readonly ChambreService $chambreService
    ) {}

    /**
     * Liste des chambres de l'hôtel connecté
     */
    public function index(Request $request): JsonResponse
    {
        $hotel = $request->user()->hotel;
        
        if (!$hotel) {
            return response()->json([
                'message' => 'Aucun hôtel associé à cet utilisateur'
            ], 404);
        }

        $chambres = $this->chambreService->listChambres($hotel->idHotel);

        return response()->json(ChambreResource::collection($chambres));
    }

    /**
     * Créer une nouvelle chambre
     */
    public function store(StoreChambreRequest $request): JsonResponse
    {
        $data = $request->validated();
        
        // ✅ DEBUG : Vérifier si les images sont présentes
        if ($request->hasFile('images')) {
            $data['images'] = $this->prepareImages($request);
        } else {
            \Log::warning('Aucune image reçue dans la requête');
        }

        $chambre = $this->chambreService->createChambre($data);
        
        return response()->json(
            new ChambreResource($chambre),
            201
        );
    }

    /**
     * Mettre à jour une chambre
     */
    public function update(UpdateChambreRequest $request, int $id): JsonResponse
    {
        $data = $request->validated();
        
        // Gestion des images
        if ($request->hasFile('images')) {
            $data['images'] = $this->prepareImages($request);
        }
        
        if ($request->has('existing_images')) {
            $data['existing_images'] = $request->input('existing_images');
        }
        
        if ($request->has('deleted_images')) {
            $data['deleted_images'] = $request->input('deleted_images');
        }

        $chambre = $this->chambreService->updateChambre($id, $data);
        
        return response()->json(new ChambreResource($chambre));
    }

    /**
     * Supprimer une chambre
     */
    public function destroy(int $id): JsonResponse
    {
        $this->chambreService->deleteChambre($id);
        
        return response()->json([
            'message' => 'Chambre supprimée avec succès'
        ]);
    }

    /**
     * Liste des équipements disponibles
     */
    public function getEquipementsChambre(): JsonResponse
    {
        return response()->json([
            'equipements' => $this->chambreService->getEquipements()
        ]);
    }

    /**
     * Types de chambre de l'hôtel connecté
     */
    public function getTypesChambre(Request $request): JsonResponse
    {
        $hotelId = $request->user()->hotel->idHotel;
        
        try {
            $types = $this->chambreService->getTypesChambre($hotelId);
            
            return response()->json($types);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de la récupération des types de chambres',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Export Excel
     */
    public function exportExcel(Request $request)
    {
        return $this->export($request, 'excel');
    }

    /**
     * Export PDF
     */
    public function exportPdf(Request $request)
    {
        return $this->export($request, 'pdf');
    }

    /**
     * Préparer les images uploadées
     */
    private function prepareImages(Request $request): array
    {
        if (!$request->hasFile('images')) {
            return [];
        }

        $images = [];
        $files = $request->file('images');
        
        // ✅ Gérer le cas où c'est un seul fichier
        if (!is_array($files)) {
            $files = [$files];
        }
        
        foreach ($files as $index => $file) {
            if ($file && $file->isValid()) {
                $images[] = [
                    'file' => $file,
                    'is_principale' => ($index === 0)
                ];
            } else {
                \Log::error("Image {$index} invalide");
            }
        }

        return $images;
    }

    /**
     * Logique commune d'export
     */
    private function export(Request $request, string $format)
    {
        $hotel = $request->user()->hotel;
        
        if (!$hotel) {
            return response()->json([
                'message' => 'Aucun hôtel trouvé'
            ], 404);
        }

        $filters = $request->only(['statut', 'type_chambre_id']);
        
        return $this->chambreService->exportChambres(
            $hotel->idHotel,
            $format,
            $filters
        );
    }
}
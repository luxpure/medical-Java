<?php
// ==========================================
// 2. CONTROLLER - ClientSearchController.php
// ==========================================
namespace App\Http\Controllers\API\Agence;

use App\Http\Controllers\Controller;
use App\Services\Agence\ClientSearchService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Auth;

class ClientSearchController extends Controller
{
    private ClientSearchService $service;

    public function __construct(ClientSearchService $service)
    {
        $this->service = $service;
    }

    /**
     * Recherche rapide
     * GET /api/agence/clients/search?term=Jean&sortBy=recent
     */
    public function quickSearch(Request $request): JsonResponse
    {
        $request->validate([
            'term' => 'required|string|min:2',
            'sortBy' => 'nullable|in:recent,reservations,name',
            'nationalite' => 'nullable|string|max:2',
            'hasLoyalty' => 'nullable|boolean'
        ]); 
        $user = Auth::user();
        $agenceId = $user->agencePartenaire->idAgence;

        $options = [
            'sortBy' => $request->input('sortBy', 'recent'),
            'nationalite' => $request->input('nationalite'),
            'hasLoyalty' => $request->boolean('hasLoyalty')
        ];

        $result = $this->service->quickSearch(
            $request->input('term'),
            $agenceId,
            $options
        );

        return response()->json($result);
    }

      /**
     * Clients récents
     * GET /api/agence/clients/recent?limit=10
     */
    public function getRecentClients(Request $request): JsonResponse
    {
        $limit = $request->integer('limit', 10);
         $user = Auth::user();
        $agenceId = $user->agencePartenaire->idAgence;

        $result = $this->service->getRecentClients($agenceId, $limit);

        return response()->json($result);
    }

   
}
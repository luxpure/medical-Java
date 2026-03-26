<?php

namespace App\Http\Controllers\API\Hotel;

use App\Http\Controllers\Controller;
use App\Services\Hotel\ClientService;
use App\Models\Client;
use App\Exports\ClientsExport;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use App\Http\Resources\Hotel\ClientResource;

class ClientController extends Controller
{
    protected ClientService $clientService;

    public function __construct()
    {
        $user = Auth::user();
        $hotelId = $user->hotel->idHotel;
        $this->clientService = new ClientService($hotelId);
    }

    /**
     * Liste des clients avec filtres par type
     */
    public function index(Request $request)
    {
        //  extraire les filtres et passer perPage
        $filters = $request->only([
            'search', 'sortBy', 'sortDir', 'type',
            'from', 'to', 'min_reservations'
        ]);
        $perPage = $request->input('per_page', 5);

        $clients = $this->clientService->listClients($filters, $perPage);

        return response()->json([
            'success' => true,
            'data' => ClientResource::collection($clients),
            'pagination' => [
                'current_page' => $clients->currentPage(),
                'last_page'    => $clients->lastPage(),
                'per_page'     => $clients->perPage(),
                'total'        => $clients->total(),
            ],
        ]);
    }

    /**
     * Affiche les détails complets d’un client spécifique
     */
    public function show($id): JsonResponse
    {
        try {
            $client = $this->clientService->getClientDetails((int)$id);

            return response()->json([
                'success' => true,
                'data' => $client,
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Client non trouvé ou n’appartient pas à cet hôtel.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des détails du client.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }


    /**
     * Statistiques des clients
     */
    public function statistics(): JsonResponse
    {
        try {
            $stats = $this->clientService->getClientStatistics();
            
            return response()->json([
                'success' => true,
                'data' => $stats
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du chargement des statistiques'
            ], 500);
        }
    }

   public function exportExcel(Request $request)
    {
        $filters = $request->all();
        return $this->clientService->exportClients('excel', $filters);
    }

    public function exportPDF(Request $request)
    {
        $filters = $request->all();
        return $this->clientService->exportClients('pdf', $filters);
    }
}
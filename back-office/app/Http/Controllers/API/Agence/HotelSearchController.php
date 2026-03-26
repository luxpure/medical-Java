<?php

namespace App\Http\Controllers\API\Agence;

use App\Http\Controllers\Controller;
use App\Services\Agence\HotelSearchService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class HotelSearchController extends Controller
{
    private HotelSearchService $hotelsearchService;

    public function __construct(HotelSearchService $hotelsearchService)
    {
        $this->hotelsearchService = $hotelsearchService;
    }

    /**
     * 🔍 RECHERCHE D'HÔTELS
     * 
     * POST /api/hotels/search
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function search(Request $request): JsonResponse
    {
        // Validation des données
        $validated = $request->validate([
            'destination' => 'required|string|min:2|max:100',
            'check_in' => 'required|date|after_or_equal:today',
            'check_out' => 'required|date|after:check_in',
            'adults' => 'required|integer|min:1|max:10',
            'children' => 'nullable|integer|min:0|max:10',
        ]);

        // Appel du service
        $result = $this->hotelsearchService->searchHotels($validated);

        return response()->json($result, $result['success'] ? 200 : 400);
    }

    public function details($hotelSlug, Request $request): JsonResponse
    {
       $searchParams = $request->only(['check_in', 'check_out', 'adults', 'children']);
        
        $result = $this->hotelsearchService->getHotelDetails($hotelSlug, $searchParams);

        if (!$result['success']) {
            return response()->json($result, 404);
        }

        return response()->json($result);
    }
}
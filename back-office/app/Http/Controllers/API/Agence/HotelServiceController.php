<?php

namespace App\Http\Controllers\API\Agence;

use App\Http\Controllers\Controller;
use App\Services\Agence\HotelServiceService;
use Illuminate\Http\Request;

class HotelServiceController extends Controller
{
    private HotelServiceService $service;

    public function __construct(HotelServiceService $service)
    {
        $this->service = $service;
    }

    public function getHotelServices(Request $request, int $hotelId)
    {
        $categoryId = $request->query('category_id', null); // 0 ou null = ALL
        $day = $request->query('day');
        $onlyActive = filter_var($request->query('onlyActive', true), FILTER_VALIDATE_BOOLEAN);
        $perPage = $request->query('per_page', 6);

        $result = $this->service->getServicesByHotel(
            hotelId: $hotelId,
            categoryId: $categoryId,
            onlyActive: $onlyActive,
            day: $day,
            perPage: $perPage
        );

        return response()->json($result);
    }

}

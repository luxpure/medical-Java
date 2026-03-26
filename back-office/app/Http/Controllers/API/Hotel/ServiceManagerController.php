<?php

namespace App\Http\Controllers\Api\Hotel;

use App\Http\Controllers\Controller;
use App\Models\HotelServices;
use App\Models\ServiceCategory;
use App\Services\Hotel\HotelServiceManager;
use App\Services\Hotel\ServiceAvailabilityManager;
use App\Http\Requests\Hotel\StoreServiceRequest;
use App\Http\Requests\Hotel\UpdateServiceRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class ServiceManagerController extends Controller
{
    protected $serviceManager;
    protected $serviceavailability;

    public function __construct(HotelServiceManager $serviceManager,ServiceAvailabilityManager $serviceavailability)
    {
        $this->serviceManager = $serviceManager;
        $this->serviceavailability = $serviceavailability;
    }

    //Récupérer l'hotel_id de l'utilisateur connecté
    private function getAuthHotelId()
    {
        $user = auth()->user();
        if (!$user || !$user->hotel) {
            abort(403, 'Vous devez être associé à un hôtel');
        }
        return  $user->hotel->idHotel;
    }

    //Liste des services avec filtres
    public function index(Request $request)
    {
        try {
            //Filtrer par hotel_id de l'utilisateur connecté
            $hotelId = $this->getAuthHotelId();
            
            $query = HotelServices::with(['category'])->where('hotel_id', $hotelId); // 🔥 CRUCIAL
            $query->when($request->filled('category_id'), function ($q) use ($request) {
                return $q->byCategory($request->category_id);
            });

            $query->when($request->boolean('active'), function ($q) {
                return $q->active();
            });

            $query->when($request->filled('popular'), function ($q) {
                return $q->popular();
            });

            $query->when($request->filled('search'), function ($q) use ($request) {
                return $q->search($request->search);
            });

            $query->when($request->filled('date'), function ($q) use ($request) {
                $day = \Carbon\Carbon::parse($request->date)->format('l');
                return $q->availableOnDay($day);
            });

            // Tri
            $sortBy = $request->get('sort_by', 'name');
            $sortOrder = $request->get('sort_order', 'asc');
            
            // 🔥 SÉCURITÉ : Valider les colonnes de tri autorisées
            $allowedSorts = ['name', 'price', 'duration', 'created_at'];
            if (!in_array($sortBy, $allowedSorts)) {
                $sortBy = 'name';
            }
            
            $query->orderBy($sortBy, $sortOrder);

            // Pagination
            $perPage = min($request->get('per_page', 6), 100); // 🔥 Limiter à max 100
            $services = $query->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $services
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des services',
            ], 500);
        }
    }

    //Créer un nouveau service
    public function store(StoreServiceRequest $request)
    {
        try {
            $hotelId = $this->getAuthHotelId();
            $data = $request->validated();
            $data['hotel_id'] = $hotelId; 
            $service = $this->serviceManager->createService($data,$request->file('images'));
            return response()->json([
                'success' => true,
                'message' => 'Service créé avec succès',
                'data' => $service->load('category')
            ], 201);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du service'
            ], 500);
        }
    }

    //Détails d'un service
    public function show($id)
    {
        try {
            $hotelId = $this->getAuthHotelId();
            $service = HotelServices::with(['category', 'pricingRules', 'hotel'])
                    ->where('hotel_id', $hotelId)
                    ->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $service
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Service non trouvé ou accès non autorisé'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération du service'
            ], 500);
        }
    }
    
    //Mettre à jour un service
    public function update(UpdateServiceRequest $request, $id)
    {
        try {
            $hotelId = $this->getAuthHotelId();
            $service = HotelServices::where('hotel_id', $hotelId)->findOrFail($id);
            $data = $request->validated();
            $data['hotel_id'] = $hotelId; 
            $images = $request->file('images') ?: null;
            $updatedService = $this->serviceManager->updateService($id, $data, $images);

            return response()->json([
                'success' => true,
                'message' => 'Service mis à jour avec succès',
                'data' => $updatedService->load('category')
            ]);
            
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Service non trouvé ou accès non autorisé'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du service'
            ], 500);
        }
    }
    
    //Supprimer un service
    public function destroy($id)
    {
        try {
            $hotelId = $this->getAuthHotelId();
            $service = HotelServices::where('hotel_id', $hotelId)->findOrFail($id);
            $this->serviceManager->deleteService($id);

            return response()->json([
                'success' => true,
                'message' => 'Service supprimé avec succès'
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Service non trouvé ou accès non autorisé'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    //Activer/Désactiver un service
    public function toggleStatus($id)
    {
        try {
            $hotelId = $this->getAuthHotelId(); 
            $service = HotelServices::where('hotel_id', $hotelId)->findOrFail($id);
            $updatedService = $this->serviceManager->toggleServiceStatus($id);

            return response()->json([
                'success' => true,
                'message' => $updatedService->is_active ? 'Service activé' : 'Service désactivé',
                'data' => $updatedService
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Service non trouvé ou accès non autorisé'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }
    
    //Marquer comme populaire
    public function togglePopular($id)
    {
        try {
            $hotelId = $this->getAuthHotelId();
            $service = HotelServices::where('hotel_id', $hotelId)->findOrFail($id);
            $updatedService = $this->serviceManager->toggleServicePopularity($id);

            return response()->json([
                'success' => true,
                'message' => $updatedService->is_popular ? 'Marqué comme populaire' : 'Retiré des populaires',
                'data' => $updatedService
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Service non trouvé ou accès non autorisé'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    
    //Services populaires
    public function popular(Request $request)
    {
        try {
            $hotelId = $this->getAuthHotelId();
            $limit = min($request->get('limit', 10), 50); 

            $services = $this->serviceManager->getPopularServices($hotelId, $limit);

            return response()->json([
                'success' => true,
                'data' => $services
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }
    
    //Catégories de services
    public function categories()
    {
        try {
            $categories = ServiceCategory::withCount('activeServices')
                ->orderBy('name')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $categories
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }



















     //Statistiques d'un service
    public function statistics(Request $request, $serviceId)
    {
        $validator = Validator::make($request->all(), [
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $hotelId = $this->getAuthHotelId();
            $service = HotelServices::where('hotel_id', $hotelId)->findOrFail($serviceId);
            $stats = $this->serviceManager->getServiceStatistics(
                $serviceId,
                $request->start_date,
                $request->end_date
            );

            return response()->json([
                'success' => true,
                'data' => $stats
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Service non trouvé ou accès non autorisé'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    //Vérifier les conflits
    public function checkConflicts(Request $request, $serviceId)
    {
        $validator = Validator::make($request->all(), [
            'date' => 'required|date',
            'time' => 'required|date_format:H:i',
            'quantity' => 'nullable|integer|min:1',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $hotelId = $this->getAuthHotelId();
            $service = HotelServices::where('hotel_id', $hotelId)->findOrFail($serviceId);
            $result = $this->serviceManager->checkConflicts(
                $serviceId,
                $request->date,
                $request->time,
                $request->quantity ?? 1
            );

            return response()->json([
                'success' => true,
                'data' => $result
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Service non trouvé ou accès non autorisé'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }



    //Créneaux disponibles pour un service
    public function availableSlots(Request $request, $serviceId)
    {
        $validator = Validator::make($request->all(), [
            'date' => 'required|date|after_or_equal:today'
        ]);
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $hotelId = $this->getAuthHotelId();
            
            $service = HotelServices::where('hotel_id', $hotelId)
                ->findOrFail($serviceId);
            Log::info('date:'.$request->date);
            $slots = $this->serviceavailability->getBookableTimeSlots($serviceId, $request->date);

            return response()->json([
                'success' => true,
                'data' => [
                    'date' => $request->date,
                    'slots' => $slots,
                    'total_slots' => count($slots)
                ]
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Service non trouvé ou accès non autorisé'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }
}
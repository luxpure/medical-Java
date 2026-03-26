<?php

namespace App\Http\Controllers\API\Hotel;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Http\Requests\Hotel\HotelInfoRequest;
use App\Services\Hotel\HotelProfileService;
use App\Traits\ApiResponse;
use App\Models\Hotel;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class HotelProfileController extends Controller
{
    use ApiResponse;

    protected HotelProfileService $hotelprofileService;

    public function __construct(HotelProfileService $hotelprofileService)
    {
        $this->hotelprofileService = $hotelprofileService;
    }

    /**
     * Compléter ou créer les infos de l'hôtel.
     */
    public function completeHotelInfo(HotelInfoRequest $request)
    {
        $user = $request->user();

        if ($user->role !== 'hotel') {
            return $this->error("Vous n'êtes pas autorisé", 403);
        }

        try {
            $hotel = $this->hotelprofileService->saveHotelInfo($user, $request->validated());

            return $this->success([
                'user' => $user->fresh(), // ✅ Recharger depuis la DB
                'hotel' => $hotel->fresh() // ✅ Toujours les données fraîches
            ], "Informations de l'hôtel sauvegardées avec succès");
        } catch (\Exception $e) {
            Log::error("Erreur completeHotelInfo: " . $e->getMessage(), [
                'user_id' => $user->id,
                'trace' => $e->getTraceAsString()
            ]);
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Mettre à jour un hôtel.
     */
    public function updateHotelInfo(HotelInfoRequest $request)
    {
        $user = $request->user();

        if ($user->role !== 'hotel') {
            return $this->error("Vous n'êtes pas autorisé", 403);
        }

        $hotel = $user->hotel()->first();
        
        if (!$hotel) {
            return $this->error("Aucun hôtel trouvé pour cet utilisateur", 404);
        }

        try {
            $updatedHotel = $this->hotelprofileService->updateHotelInfo(
                $hotel->idHotel, 
                $request->validated()
            );

            // ✅ Recharger les relations depuis la DB
            $updatedHotel->load([
                'equipements', 
                'services', 
                'images'
            ]);

            return $this->success([
                'hotel' => $updatedHotel
            ], "Informations mises à jour avec succès");
            
        } catch (\Exception $e) {
            Log::error("❌ [HotelController] Erreur updateHotelInfo", [
                'message' => $e->getMessage(),
                'user_id' => $user->id,
                'hotel_id' => $hotel->idHotel,
                'trace' => $e->getTraceAsString()
            ]);
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Récupérer les infos de l'hôtel connecté.
     * ✅ TOUJOURS depuis la base de données (pas de cache)
     */
    public function getHotelInfo(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'hotel') {
            return $this->error("Vous n'êtes pas autorisé", 403);
        }

        // ✅ Requête directe à la DB avec relations
        $hotel = $user->hotel()
            ->with([
                'equipements', 
                'services', 
                'images',
                'chambres' => function($query) {
                    $query->with(['equipements', 'images']);
                }
            ])
            ->first();

        if (!$hotel) {
            return $this->error("Aucun hôtel trouvé pour cet utilisateur", 404);
        }

        return $this->success(['hotel' => $hotel]);
    }

    /**
     * Récupérer la liste des équipements disponibles.
     */
    public function getEquipements()
    {
        try {
            $equipements = $this->hotelprofileService->getEquipements();
            
            return $this->success(['equipements' => $equipements]);
        } catch (\Exception $e) {
            Log::error("Erreur getEquipements: " . $e->getMessage());
            return $this->error("Erreur lors de la récupération des équipements", 500);
        }
    }

    /**
     * Récupérer la liste des services disponibles.
     */
    public function getServices()
    {
        try {
            $services = $this->hotelprofileService->getServices();
            
            return $this->success(['services' => $services]);
        } catch (\Exception $e) {
            Log::error("Erreur getServices: " . $e->getMessage());
            return $this->error("Erreur lors de la récupération des services", 500);
        }
    }

    /**
     * Upload une photo d'hôtel.
     */
    public function uploadPhoto(Request $request)
    {
        $request->validate([
            'photo' => 'required|image|mimes:jpeg,png,jpg,webp|max:5120' // 5MB max
        ]);

        $user = $request->user();
        $hotel = $user->hotel;
        
        if (!$hotel) {
            return $this->error("Aucun hôtel trouvé pour cet utilisateur", 404);
        }

        try {
            // ✅ Stocker la photo
            $path = $request->file('photo')->store('hotel_photos', 'public');

            // ✅ Créer l'enregistrement en DB
            $photo = $hotel->images()->create([
                'image_path' => 'storage/' . $path,
                'is_primary' => false
            ]);
            // ✅ Recharger la photo depuis la DB
            $photo->refresh();

            return $this->success([
                'photo' => $photo
            ], "Photo uploadée avec succès");
            
        } catch (\Exception $e) {
            Log::error("❌ [HotelController] Erreur upload photo", [
                'message' => $e->getMessage(),
                'user_id' => $user->id,
                'hotel_id' => $hotel->idHotel,
                'trace' => $e->getTraceAsString()
            ]);
            return $this->error("Erreur lors de l'upload de la photo", 500);
        }
    }

    /**
     * Supprime une photo d'hôtel.
     */
    public function deletePhoto(Request $request, $id)
    {
        $user = $request->user();
        $hotel = $user->hotel;
        
        if (!$hotel) {
            return $this->error("Aucun hôtel trouvé pour cet utilisateur", 404);
        }

        // ✅ Vérifier que la photo appartient bien à cet hôtel
        $photo = $hotel->images()->find($id);

        if (!$photo) {
            return $this->error("Photo non trouvée ou n'appartient pas à votre hôtel", 404);
        }

        try {
            // ✅ Supprimer le fichier physique
            $filePath = str_replace('storage/', '', $photo->image_path);
            
            if (Storage::disk('public')->exists($filePath)) {
                Storage::disk('public')->delete($filePath);
            }

            // ✅ Supprimer l'enregistrement en DB
            $photo->delete();
            return $this->success([], "Photo supprimée avec succès");
            
        } catch (\Exception $e) {
            Log::error("❌ [HotelController] Erreur suppression photo", [
                'message' => $e->getMessage(),
                'user_id' => $user->id,
                'hotel_id' => $hotel->idHotel,
                'photo_id' => $id,
                'trace' => $e->getTraceAsString()
            ]);
            return $this->error("Erreur lors de la suppression de la photo", 500);
        }
    }

    /**
     * Récupérer les statistiques de complétion du profil hôtel.
     */
    public function getCompletionStats(Request $request)
    {
        $user = $request->user();
        
        if ($user->role !== 'hotel') {
            return $this->error("Vous n'êtes pas autorisé", 403);
        }
        
        $hotel = $user->hotel;

        if (!$hotel) {
            return $this->error("Aucun hôtel trouvé pour cet utilisateur", 404);
        }

        try {
            // ✅ Calcul en temps réel depuis la DB
            $stats = $this->hotelprofileService->getCompletionStats($hotel->idHotel);
            return $this->success($stats);
            
        } catch (\Exception $e) {
            Log::error("❌ [HotelController] Erreur stats complétion", [
                'message' => $e->getMessage(),
                'user_id' => $user->id,
                'hotel_id' => $hotel->idHotel,
                'trace' => $e->getTraceAsString()
            ]);
            return $this->error("Erreur lors de la récupération des statistiques", 500);
        }
    }
}
<?php

namespace App\Http\Controllers\API\Hotel;

use App\Http\Controllers\Controller;
use App\Models\TypeChambre;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class ChambreTypeController extends Controller
{
    /**
     * 📊 Obtenir les statistiques des types de chambres
     */
    public function stats()
    {
        $hotelId = Auth::user()->hotel->idHotel;
        
        try {
            // Récupérer tous les types de cet hôtel
            $roomTypes = TypeChambre::where('hotel_id', $hotelId)
                ->withCount(['chambres' => function($query) use ($hotelId) {
                    $query->where('idHotel', $hotelId); // 🔑 FILTRER par hotel_id
                }])
                ->get();

            // Calculer les statistiques
            $totalTypes = $roomTypes->count();
            $totalRooms = $roomTypes->sum('chambres_count');
            
            // Prix moyen (en excluant les types sans prix)
            $typesWithPrice = $roomTypes->filter(fn($type) => $type->prix_base > 0);
            $avgPrice = $typesWithPrice->count() > 0 
                ? $typesWithPrice->avg('prix_base') 
                : 0;
            
            // Capacité maximale
            $maxCapacity = $roomTypes->max('capacite_max') ?? 0;

            return response()->json([
                'success' => true,
                'data' => [
                    'totalTypes' => $totalTypes,
                    'totalRooms' => $totalRooms,
                    'avgPrice' => round($avgPrice, 2),
                    'maxCapacity' => $maxCapacity,
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du calcul des statistiques'
            ], 500);
        }
    }

    /**
     * 📋 Liste tous les types de chambres de l'hôtel
     */
    public function index()
    {
        $hotelId = Auth::user()->hotel->idHotel;
        try {
            // Filtrage direct par hotel_id (beaucoup plus rapide)
            $roomTypes = TypeChambre::where('hotel_id', $hotelId)
                ->withCount('chambres')
                ->orderBy('ordre_affichage', 'asc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $roomTypes
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur récupération'], 500);
        }
    }

    /**
     * 👁️ Affiche un type de chambre spécifique (Sécurisé par Hôtel)
     */
    public function show($id)
    {
        $hotelId = Auth::user()->hotel->idHotel;

        try {
            $roomType = TypeChambre::where('hotel_id', $hotelId)
                ->with(['chambres' => function($query) use ($hotelId) {
                    $query->select('chambre_id', 'type_chambre_id', 'numero_chambre', 'statut');
                }])
                ->withCount('chambres')
                ->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $roomType
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            // Si l'ID n'existe pas OU s'il appartient à un autre hôtel
            return response()->json([
                'success' => false,
                'message' => 'Type de chambre introuvable ou accès non autorisé'
            ], 404);
            
        } catch (\Exception $e) {            
            return response()->json([
                'success' => false,
                'message' => 'Une erreur est survenue lors de la récupération',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * ✨ Crée un nouveau type de chambre
     */
    public function store(Request $request)
    {
        $hotelId = Auth::user()->hotel->idHotel;

        $validator = Validator::make($request->all(), [
            // Unicité du nom limitée à cet hôtel uniquement
            'nom' => [
                'required', 'string', 'max:255',
                Rule::unique('type_chambres')->where(fn ($q) => $q->where('hotel_id', $hotelId))
            ],
            'description' => 'nullable|string',
            'capacite_max' => 'required|integer|min:1',
            'prix_base' => 'required|numeric|min:0',
            'ordre_affichage' => 'required|integer|min:0',
            'image' => 'nullable|image|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        try {
            $data = $validator->validated();
            $data['hotel_id'] = $hotelId; // 🔑 CRUCIAL : Lier à l'hôtel

            if ($request->hasFile('image')) {
                $file = $request->file('image');
                $directory = "type_chambres";
                $path = Storage::disk('public')->put($directory, $file);
                $data['image_path'] = $path;
            }

            $roomType = TypeChambre::create($data);

            return response()->json([
                'success' => true,
                'data' => $roomType->loadCount('chambres')
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * ✏️ Met à jour un type de chambre
     */
    public function update(Request $request, $id)
    {
        $hotelId = Auth::user()->hotel->idHotel;

        try {
            // On vérifie que le type appartient bien à l'hôtel via hotel_id
            $roomType = TypeChambre::where('hotel_id', $hotelId)->findOrFail($id);

            $validator = Validator::make($request->all(), [
                'nom' => [
                    'required', 'string', 'max:255',
                    Rule::unique('type_chambres')->ignore($id)->where(fn ($q) => $q->where('hotel_id', $hotelId))
                ],
                'description' => 'nullable|string',
                'capacite_max' => 'required|integer|min:1',
                'prix_base' => 'required|numeric|min:0',
                'ordre_affichage' => 'required|integer|min:0',
                'image' => 'nullable|image|max:5120',
            ]);

            if ($validator->fails()) return response()->json(['errors' => $validator->errors()], 422);

            $data = $validator->validated();

            if ($request->hasFile('image')) {
                if ($roomType->image_path) Storage::disk('public')->delete($roomType->image_path);
                $data['image_path'] = $request->file('image')->store("hotels/{$hotelId}/types", 'public');
            }

            $roomType->update($data);

            return response()->json(['success' => true, 'data' => $roomType]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Non autorisé ou introuvable'], 403);
        }
    }

    /**
     * 🗑️ Supprime un type de chambre
     */
    public function destroy($id)
    {
        $hotelId = Auth::user()->hotel->idHotel;
        try {
            $roomType = TypeChambre::where('hotel_id', $hotelId)->withCount('chambres')->findOrFail($id);

            if ($roomType->chambres_count > 0) {
                return response()->json(['message' => "Ce type est utilisé par {$roomType->chambres_count} chambre(s)"], 409);
            }

            if ($roomType->image_path) Storage::disk('public')->delete($roomType->image_path);
            
            $roomType->delete();
            return response()->json(['success' => true, 'message' => 'Supprimé']);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur'], 500);
        }
    }
}
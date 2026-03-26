<?php

namespace App\Services\Hotel;

use App\Models\Chambre;
use App\Models\TypeChambre;
use App\Models\EquipementChambre;
use App\Models\ChambreImage;
use App\Exports\ChambresExport;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;

class ChambreService
{
    private const STATUTS = [
        'disponible' => 'Disponible',
        'reservee' => 'Réservée',
        'occupee' => 'Occupée',
        'maintenance' => 'Maintenance'
    ];

    /**
     * Liste des chambres avec relations
     */
    public function listChambres(int $hotelId)
    {
        return Chambre::with([
                'hotel:idHotel,nom',
                'typeChambre:id,nom',
                'equipements:id,nom',
                'images:chambre_id,image_path,is_principale'
            ])
            ->where('idHotel', $hotelId)
            ->orderBy('numero_chambre')
            ->get();
    }

    /**
     * Créer une chambre
     */
    public function createChambre(array $data): Chambre
    {
        return DB::transaction(function () use ($data) {
            $images = $data['images'] ?? [];
            $equipements = $data['equipements'] ?? [];
            
            unset($data['images'], $data['equipements']);

            $chambre = Chambre::create($data);

            $this->syncEquipements($chambre, $equipements);
            $this->syncImages($chambre, $images);
            
            return $chambre->load([
                'hotel',
                'typeChambre',
                'equipements',
                'images'
            ]);
        });
    }

    /**
     * Mettre à jour une chambre
     */
    public function updateChambre(int $id, array $data): Chambre
    {
        return DB::transaction(function () use ($id, $data) {
            $chambre = Chambre::findOrFail($id);
            
            $images = $data['images'] ?? [];
            $deletedImages = $data['deleted_images'] ?? [];
            $equipements = $data['equipements'] ?? [];
            
            unset($data['images'], $data['existing_images'], $data['deleted_images'], $data['equipements']);

            $chambre->update($data);
            
            $this->syncEquipements($chambre, $equipements);
            $this->handleImageUpdates($chambre, $images, $deletedImages);
            
            return $chambre->load([
                'hotel',
                'typeChambre',
                'equipements',
                'images'
            ]);
        });
    }

    /**
     * Supprimer une chambre
     */
    public function deleteChambre(int $id): bool
    {
        return DB::transaction(function () use ($id) {
            $chambre = Chambre::findOrFail($id);
            
            $this->deleteAllImages($chambre);
            
            return (bool) $chambre->delete();
        });
    }

    /**
     * Supprimer une image spécifique
     */
    public function deleteImage(int $imageId): bool
    {
        $image = ChambreImage::findOrFail($imageId);
        
        Storage::disk('public')->delete($image->image_path);
        
        return $image->delete();
    }

    /**
     * Liste des équipements
     */
    public function getEquipements(): array
    {
        return EquipementChambre::select('id', 'nom')
            ->orderBy('nom')
            ->get()
            ->toArray();
    }

    /**
     * Types de chambre d'un hôtel
     */
    public function getTypesChambre(int $hotelId)
    {
        return TypeChambre::where('hotel_id', $hotelId)
            ->select('id', 'nom')
            ->orderBy('ordre_affichage')
            ->get();
    }

    /**
     * Export des chambres (Excel/PDF)
     */
    public function exportChambres(int $hotelId, string $format = 'excel', array $filters = [])
    {
        $chambres = $this->getChambresForExport($hotelId, $filters);
        $data = $this->formatChambresForExport($chambres);
        $filename = 'chambres-' . date('Y-m-d');

        if ($format === 'pdf') {
            return $this->generatePdfExport($data, $hotelId, $filename);
        }

        return $this->generateExcelExport($data, $filename, $format);
    }

    /* ========================================
     * MÉTHODES PRIVÉES
     * ======================================== */

    /**
     * Synchroniser les équipements
     */
    private function syncEquipements(Chambre $chambre, array $equipements): void
    {
        if (!empty($equipements)) {
            $chambre->equipements()->sync($equipements);
        }
    }

    /**
     * Synchroniser les images
     */

    private function syncImages(Chambre $chambre, array $images): void
    {
        if (empty($images)) {
            \Log::warning('Aucune image à synchroniser pour la chambre : ' . $chambre->chambre_id);
            return;
        }

        foreach ($images as $index => $imageData) {
            $file = is_array($imageData) ? $imageData['file'] : $imageData;
            $isPrincipale = is_array($imageData) ? ($imageData['is_principale'] ?? false) : false;

            if ($file && method_exists($file, 'store')) {
                try {
                    $path = $file->store('chambres', 'public');

                    ChambreImage::create([
                        'chambre_id' => $chambre->chambre_id,
                        'image_path' => $path,
                        'is_principale' => $isPrincipale,
                    ]);
                } catch (\Exception $e) {
                    \Log::error("Erreur stockage image {$index} : " . $e->getMessage());
                }
            } else {
                \Log::error("Fichier {$index} invalide");
            }
        }
    }

    /**
     * Gérer les mises à jour d'images
     */
    private function handleImageUpdates(Chambre $chambre, array $newImages, array $deletedImages): void
    {
        // Supprimer les images marquées
        if (!empty($deletedImages)) {
            foreach ($deletedImages as $imageId) {
                $this->deleteImage($imageId);
            }
        }
        
        // Ajouter les nouvelles images
        if (!empty($newImages)) {
            $this->syncImages($chambre, $newImages);
        }
    }

    /**
     * Supprimer toutes les images d'une chambre
     */
    private function deleteAllImages(Chambre $chambre): void
    {
        if ($chambre->images()->exists()) {
            foreach ($chambre->images as $image) {
                Storage::disk('public')->delete($image->image_path);
                $image->delete();
            }
        }
    }

    /**
     * Récupérer les chambres pour export
     */
    private function getChambresForExport(int $hotelId, array $filters = [])
    {
        $query = Chambre::with(['typeChambre:id,nom', 'equipements:id,nom'])
            ->where('idHotel', $hotelId);

        if (!empty($filters['statut'])) {
            $query->where('statut', $filters['statut']);
        }

        if (!empty($filters['type_chambre_id'])) {
            $query->where('type_chambre_id', $filters['type_chambre_id']);
        }

        return $query->orderBy('numero_chambre')->get();
    }

    /**
     * Formater les données pour l'export
     */
    private function formatChambresForExport($chambres): array
    {
        return $chambres->map(function($chambre, $index) {
            return [
                'NUM' => $index + 1,
                'Numéro' => $chambre->numero_chambre,
                'Type' => $chambre->typeChambre->nom ?? '-',
                'Capacité' => $chambre->capacite,
                'Prix nuitée' => number_format($chambre->prix_nuitee, 2) . ' MAD',
                'Superficie' => $chambre->superficie ? $chambre->superficie . ' m²' : '-',
                'Statut' => self::STATUTS[$chambre->statut] ?? $chambre->statut,
                'Disponible externe' => $chambre->disponibilite_externe ? 'Oui' : 'Non',
                'Active' => $chambre->is_active ? 'Oui' : 'Non',
                'Équipements' => $this->formatEquipements($chambre->equipements),
                'Dernière MAJ' => $chambre->derniere_mise_a_jour?->format('d/m/Y') ?? '-',
            ];
        })->toArray();
    }

    /**
     * Formater la liste des équipements
     */
    private function formatEquipements($equipements): string
    {
        return $equipements->isEmpty() 
            ? '-' 
            : $equipements->pluck('nom')->implode(', ');
    }

    /**
     * Générer l'export PDF
     */
    private function generatePdfExport(array $data, int $hotelId, string $filename)
    {
        $pdf = Pdf::loadView('pdf.chambres_pdf', [
            'chambres' => $data,
            'hotel' => \App\Models\Hotel::find($hotelId),
            'dateExport' => now()->format('d/m/Y H:i')
        ])->setPaper('a4', 'landscape');
        
        return $pdf->download($filename . '.pdf');
    }

    /**
     * Générer l'export Excel/CSV
     */
    private function generateExcelExport(array $data, string $filename, string $format)
    {
        $extension = $format === 'csv' ? 'csv' : 'xlsx';
        
        return Excel::download(
            new ChambresExport($data),
            $filename . '.' . $extension
        );
    }
}
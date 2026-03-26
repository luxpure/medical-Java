<?php

namespace App\Http\Requests\Hotel;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreChambreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $chambreId = $this->route('id');
        
        return [
            'idHotel' => 'sometimes|exists:hotels,idHotel',
            'type_chambre_id' => 'sometimes|exists:type_chambres,id',
            'numero_chambre' => [
                'sometimes',
                'string',
                'max:20',
                Rule::unique('chambres', 'numero_chambre')->ignore($chambreId, 'chambre_id')
            ],
            'capacite' => 'sometimes|integer|min:1|max:20',
            'prix_nuitee' => 'sometimes|numeric|min:0',
            'superficie' => 'nullable|numeric|min:0',
            'statut' => 'sometimes|in:disponible,reservee,occupee,maintenance',
            'disponibilite_externe' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
            'derniere_mise_a_jour' => 'nullable|date',
            
            // ✅ NOUVELLES IMAGES
            'images' => 'nullable|array|max:10',
            'images.*' => 'image|mimes:jpeg,jpg,png,webp|max:5120',
            
            // ✅ IMAGES EXISTANTES À CONSERVER
            'existing_images' => 'nullable|array',
            'existing_images.*' => 'exists:chambre_images,id',
            
            // ✅ IMAGES À SUPPRIMER
            'deleted_images' => 'nullable|array',
            'deleted_images.*' => 'exists:chambre_images,id',
            
            // ✅ ÉQUIPEMENTS
            'equipements' => 'nullable|array',
            'equipements.*' => 'exists:equipements_chambres,id',
        ];
    }

    public function messages(): array
    {
        return [
            'images.*.image' => 'Chaque fichier doit être une image',
            'images.*.mimes' => 'Format accepté : JPEG, JPG, PNG, WEBP',
            'images.*.max' => 'Taille maximale : 5MB par image',
            'existing_images.*.exists' => 'Image existante introuvable',
            'deleted_images.*.exists' => 'Image à supprimer introuvable',
        ];
    }
}
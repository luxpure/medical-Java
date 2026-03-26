<?php

namespace App\Http\Requests\Agence;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAgenceInfoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->agencePartenaire()->exists();
    }

    public function rules(): array
    {
        return [
            'nom_commercial' => 'sometimes|required|string|max:255',
            'raison_sociale' => 'sometimes|nullable|string|max:200',
            'siret_ou_license' => 'sometimes|nullable|string|max:50',
            'type_agence' => 'sometimes|required|in:tour_operator,agence_detaillant,OTA,DMC',
            'adresse_siege' => 'sometimes|required|string',
            'ville' => 'sometimes|required|string|max:100',
            'code_postal' => 'sometimes|nullable|string|max:20',
            'pays' => 'sometimes|required|string|max:100', // Retirer 'default:Maroc'
            'telephone' => 'sometimes|required|string|max:255',
            'email_commercial' => 'sometimes|nullable|email|max:150',
            'site_web' => 'sometimes|nullable|url|max:200',
            'logo' => 'sometimes|image|mimes:jpeg,png,jpg,gif|max:2048',
            'description' => 'sometimes|nullable|string',
            'nombre_employes' => 'sometimes|nullable|integer|min:1',
            'remove_logo' => 'sometimes|boolean'
        ];
    }

    public function messages(): array
    {
        return [
            'nom_commercial.required' => 'Le nom commercial est obligatoire',
            'type_agence.required' => 'Le type d\'agence est obligatoire',
            'type_agence.in' => 'Le type d\'agence sélectionné est invalide',
            'adresse_siege.required' => 'L\'adresse du siège est obligatoire',
            'ville.required' => 'La ville est obligatoire',
            'pays.required' => 'Le pays est obligatoire',
            'telephone.required' => 'Le téléphone est obligatoire',
            'email_commercial.email' => 'L\'email commercial doit être une adresse valide',
            'site_web.url' => 'Le site web doit être une URL valide',
            'logo.image' => 'Le logo doit être une image',
            'logo.mimes' => 'Le logo doit être au format JPEG, PNG, JPG ou GIF',
            'logo.max' => 'Le logo ne doit pas dépasser 2Mo',
            'nombre_employes.integer' => 'Le nombre d\'employés doit être un nombre entier',
            'nombre_employes.min' => 'Le nombre d\'employés doit être au moins de 1'
        ];
    }

    /**
     * Préparer les données pour la validation
     */
    protected function prepareForValidation()
    {
        // Définir la valeur par défaut pour le pays
        if (!$this->has('pays') || empty($this->pays)) {
            $this->merge([
                'pays' => 'Maroc'
            ]);
        }
    }
}
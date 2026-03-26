<?php

namespace App\Http\Requests\Hotel;

use Illuminate\Foundation\Http\FormRequest;

class HotelInfoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
       return [
            // CHAMPS EXISTANTS
            'nom' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|max:255',
            'description' => 'sometimes|required|string',
            'telephone' => 'sometimes|required|string|max:20',
            'ville' => 'sometimes|required|string|max:100',
            'pays' => 'sometimes|required|string|max:100',
            'adresse' => 'sometimes|required|string|max:255',
            'etoiles' => 'sometimes|required|integer|min:1|max:5',
            
            // Services
            'services' => 'nullable|array',
            'services.*' => 'integer|exists:services,id',

            // Équipements
            'equipements' => 'nullable|array',
            'equipements.*' => 'integer|exists:equipements,id',

            // ✅ NOUVEAUX CHAMPS COMPLÉMENTAIRES
            // Informations juridiques
            'raison_sociale' => 'nullable|string|max:255',
            'registre_commerce' => 'nullable|string|max:100',
            'identifiant_fiscal' => 'nullable|string|max:100',
            'numero_tva' => 'nullable|string|max:100',
            
            // Coordonnées professionnelles
            'site_web' => 'nullable|url|max:255',
            'fax' => 'nullable|string|max:255',
            
            // Géolocalisation
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'prix_public' => 'nullable|numeric|min:0',
            
            // Horaires
            'check_in_time' => 'nullable|date_format:H:i',
            'check_out_time' => 'nullable|date_format:H:i',
            'delai_annulation_gratuite' => 'nullable|integer|min:1|max:168', // heures (1 semaine)
            
            // Caractéristiques
            'categorie' => 'nullable|in:economique,standard,superieur,luxe',
            'nombre_chambres_total' => 'nullable|integer|min:1|max:1000',
            'nombre_etages' => 'nullable|integer|min:1|max:50',
            'annee_construction' => 'nullable|integer|min:1900|max:'.date('Y'),
            
            // Politiques
            'animaux_acceptes' => 'nullable|boolean',
            'frais_animaux' => 'nullable|numeric|min:0',
            'conditions_generales' => 'nullable|string|max:1000',
            
            // Configuration paiement
            'delai_paiement_hotel' => 'nullable|integer|min:1|max:30',
            'modalites_paiement' => 'nullable|array',
            'modalites_paiement.*' => 'string|in:carte_credit,carte_debit,especes,cheque,virement,paypal,autres'
        ];
    }

    // ✅ PRÉPARATION DES DONNÉES AVANT VALIDATION
    public function prepareForValidation()
    {
        // Convertir les champs booléens
        if ($this->has('animaux_acceptes')) {
            $this->merge([
                'animaux_acceptes' => filter_var($this->animaux_acceptes, FILTER_VALIDATE_BOOLEAN)
            ]);
        }

        // Nettoyer les champs numériques
        $numericFields = [
            'latitude', 'longitude', 'prix_public', 'frais_animaux',
            'nombre_chambres_total', 'nombre_etages', 'delai_paiement_hotel',
            'delai_annulation_gratuite', 'annee_construction'
        ];

        foreach ($numericFields as $field) {
            if ($this->has($field) && $this->$field === '') {
                $this->merge([$field => null]);
            }
        }

        // Formater les heures
        if ($this->has('check_in_time') && $this->check_in_time) {
            $this->merge(['check_in_time' => $this->formatTime($this->check_in_time)]);
        }
        if ($this->has('check_out_time') && $this->check_out_time) {
            $this->merge(['check_out_time' => $this->formatTime($this->check_out_time)]);
        }
    }

    // ✅ MESSAGES PERSONNALISÉS
    public function messages()
    {
        return [
            'categorie.in' => 'La catégorie doit être l\'une des valeurs suivantes : économique, standard, supérieur, luxe',
            'check_in_time.date_format' => 'Le format de l\'heure de check-in doit être HH:MM',
            'check_out_time.date_format' => 'Le format de l\'heure de check-out doit être HH:MM',
            'annee_construction.min' => 'L\'année de construction doit être supérieure à 1900',
            'annee_construction.max' => 'L\'année de construction ne peut pas être dans le futur',
            'modalites_paiement.*.in' => 'Les modalités de paiement acceptées sont : carte bancaire, virement, espèces, chèque'
        ];
    }

    // ✅ FONCTION UTILITAIRE POUR FORMATER LES HEURES
    private function formatTime($time)
    {
        if (preg_match('/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/', $time)) {
            return $time;
        }
        return null;
    }

    // Forcer Laravel à renvoyer JSON si validation échoue
    protected function failedValidation(\Illuminate\Contracts\Validation\Validator $validator)
    {
        $response = response()->json([
            'status' => 'error',
            'message' => 'Erreur de validation',
            'errors' => $validator->errors()
        ], 422);

        throw new \Illuminate\Validation\ValidationException($validator, $response);
    }
}
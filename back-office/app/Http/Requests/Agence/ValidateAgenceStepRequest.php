<?php

namespace App\Http\Requests\Agence;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class ValidateAgenceStepRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return $this->getStepRules($this->route('step'));
    }

    public function messages(): array
    {
        return [
            // Informations générales
            'nom_commercial.required' => 'Le nom commercial est obligatoire.',
            'nom_commercial.string' => 'Le nom commercial doit être une chaîne de caractères.',
            'nom_commercial.max' => 'Le nom commercial ne peut pas dépasser 200 caractères.',
            
            'raison_sociale.string' => 'La raison sociale doit être une chaîne de caractères.',
            'raison_sociale.max' => 'La raison sociale ne peut pas dépasser 200 caractères.',
            
            'siret_ou_license.string' => 'Le SIRET ou licence doit être une chaîne de caractères.',
            'siret_ou_license.max' => 'Le SIRET ou licence ne peut pas dépasser 50 caractères.',
            'siret_ou_license.unique' => 'Ce SIRET ou licence est déjà utilisé.',
            
            'type_agence.required' => 'Le type d\'agence est obligatoire.',
            'type_agence.in' => 'Le type d\'agence sélectionné est invalide.',
            
            'nombre_employes.integer' => 'Le nombre d\'employés doit être un nombre entier.',
            'nombre_employes.min' => 'Le nombre d\'employés ne peut pas être négatif.',
            
            'logo.image' => 'Le logo doit être une image.',
            'logo.mimes' => 'Le logo doit être au format JPEG, PNG, JPG ou GIF.',
            'logo.max' => 'Le logo ne peut pas dépasser 2MB.',
            
            // Localisation
            'adresse_siege.required' => 'L\'adresse du siège est obligatoire.',
            'adresse_siege.string' => 'L\'adresse du siège doit être une chaîne de caractères.',
            
            'ville.required' => 'La ville est obligatoire.',
            'ville.string' => 'La ville doit être une chaîne de caractères.',
            'ville.max' => 'La ville ne peut pas dépasser 100 caractères.',
            
            'code_postal.string' => 'Le code postal doit être une chaîne de caractères.',
            'code_postal.max' => 'Le code postal ne peut pas dépasser 20 caractères.',
            
            'pays.string' => 'Le pays doit être une chaîne de caractères.',
            'pays.max' => 'Le pays ne peut pas dépasser 100 caractères.',
            
            // Contact
            'telephone.required' => 'Le téléphone est obligatoire.',
            'telephone.string' => 'Le téléphone doit être une chaîne de caractères.',
            'telephone.max' => 'Le téléphone ne peut pas dépasser 20 caractères.',
            
            'email_commercial.email' => 'L\'email commercial doit être une adresse email valide.',
            'email_commercial.max' => 'L\'email commercial ne peut pas dépasser 150 caractères.',
            
            'site_web.url' => 'Le site web doit être une URL valide.',
            'site_web.max' => 'Le site web ne peut pas dépasser 200 caractères.',
            
            'description.string' => 'La description doit être une chaîne de caractères.',
            
            // Documents
            'documents.*.type_document.required' => 'Le type de document est obligatoire.',
            'documents.*.type_document.in' => 'Le type de document sélectionné est invalide.',
            
            'documents.*.nom_document.required' => 'Le nom du document est obligatoire.',
            'documents.*.nom_document.string' => 'Le nom du document doit être une chaîne de caractères.',
            'documents.*.nom_document.max' => 'Le nom du document ne peut pas dépasser 200 caractères.',
            
            'documents.*.date_emission.date' => 'La date d\'émission doit être une date valide.',
            
            'documents.*.date_expiration.date' => 'La date d\'expiration doit être une date valide.',
            'documents.*.date_expiration.after' => 'La date d\'expiration doit être après la date d\'émission.',
            
            'documents.*.file.required' => 'Le fichier du document est obligatoire.',
            'documents.*.file.file' => 'Le document doit être un fichier.',
            'documents.*.file.mimes' => 'Les documents doivent être au format PDF, JPG, JPEG ou PNG.',
            'documents.*.file.max' => 'Chaque document ne peut pas dépasser 5MB.',
        ];
    }

    protected function getStepRules(int $step): array
    {
        return match($step) {
            0 => [ // Informations générales
                'nom_commercial' => 'required|string|max:200',
                'raison_sociale' => 'nullable|string|max:200',
                'siret_ou_license' => 'nullable|string|max:50|unique:agence_partenaires,siret_ou_license',
                'type_agence' => 'required|in:tour_operator,agence_detaillant,OTA,DMC',
                'nombre_employes' => 'nullable|integer|min:0',
                'logo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            ],
            1 => [ // Localisation
                'adresse_siege' => 'required|string',
                'ville' => 'required|string|max:100',
                'code_postal' => 'nullable|string|max:20',
                'pays' => 'nullable|string|max:100',
            ],
            2 => [ // Contact
                'telephone' => 'required|string|max:20',
                'email_commercial' => 'nullable|email|max:150',
                'site_web' => 'nullable|url|max:200',
                'description' => 'nullable|string',
            ],
            3 => [ // Documents
                'documents' => 'required|array|min:1',
                'documents.*.type_document' => 'required|in:licence,assurance,contrat,kbis,fiscal,autre',
                'documents.*.nom_document' => 'required|string|max:200',
                'documents.*.date_emission' => 'nullable|date',
                'documents.*.date_expiration' => 'nullable|date|after:documents.*.date_emission',
                'documents.*.file' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120',
            ],
            default => throw new \InvalidArgumentException('Étape de validation invalide.')
        };
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Veuillez corriger les erreurs dans le formulaire.',
            'errors' => $validator->errors()
        ], 422));
    }

    protected function prepareForValidation()
    {
        // S'assurer que l'étape est un entier
        $this->merge([
            'step' => (int) $this->route('step')
        ]);
    }
}
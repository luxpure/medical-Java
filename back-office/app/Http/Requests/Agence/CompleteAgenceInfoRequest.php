<?php

namespace App\Http\Requests\Agence;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class CompleteAgenceInfoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // Informations générales
            'nom_commercial' => 'required|string|max:200',
            'raison_sociale' => 'nullable|string|max:200',
            'siret_ou_license' => 'nullable|string|max:50|unique:agence_partenaires,siret_ou_license',
            'type_agence' => 'required|in:tour_operator,agence_detaillant,OTA,DMC',
            'nombre_employes' => 'nullable|integer|min:0',
            
            // Localisation
            'adresse_siege' => 'required|string',
            'ville' => 'required|string|max:100',
            'code_postal' => 'nullable|string|max:20',
            'pays' => 'nullable|string|max:100',
            
            // Contact
            'telephone' => 'required|string|max:20',
            'email_commercial' => 'nullable|email|max:150',
            'site_web' => 'nullable|url|max:200',
            'description' => 'nullable|string',
            
            // Logo
            'logo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            
            // Documents
            'documents' => 'required|array|min:1',
            'documents.*.type_document' => 'required|in:licence,assurance,contrat,kbis,fiscal,autre',
            'documents.*.nom_document' => 'required|string|max:200',
            'documents.*.date_emission' => 'nullable|date',
            'documents.*.date_expiration' => 'nullable|date|after:documents.*.date_emission',
            'documents.*.file' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120',
        ];
    }

    public function messages(): array
    {
        return [
            // Informations générales
            'nom_commercial.required' => 'Le nom commercial de votre agence est obligatoire.',
            'nom_commercial.string' => 'Le nom commercial doit être une chaîne de caractères.',
            'nom_commercial.max' => 'Le nom commercial ne peut pas dépasser 200 caractères.',
            
            'raison_sociale.string' => 'La raison sociale doit être une chaîne de caractères.',
            'raison_sociale.max' => 'La raison sociale ne peut pas dépasser 200 caractères.',
            
            'siret_ou_license.string' => 'Le numéro SIRET ou licence doit être une chaîne de caractères.',
            'siret_ou_license.max' => 'Le numéro SIRET ou licence ne peut pas dépasser 50 caractères.',
            'siret_ou_license.unique' => 'Ce numéro SIRET ou licence est déjà utilisé par une autre agence.',
            
            'type_agence.required' => 'Veuillez sélectionner le type de votre agence.',
            'type_agence.in' => 'Le type d\'agence sélectionné n\'est pas valide.',
            
            'nombre_employes.integer' => 'Le nombre d\'employés doit être un nombre entier.',
            'nombre_employes.min' => 'Le nombre d\'employés ne peut pas être négatif.',
            
            // Localisation
            'adresse_siege.required' => 'L\'adresse du siège social est obligatoire.',
            'adresse_siege.string' => 'L\'adresse du siège doit être une chaîne de caractères.',
            
            'ville.required' => 'La ville est obligatoire.',
            'ville.string' => 'La ville doit être une chaîne de caractères.',
            'ville.max' => 'Le nom de la ville ne peut pas dépasser 100 caractères.',
            
            'code_postal.string' => 'Le code postal doit être une chaîne de caractères.',
            'code_postal.max' => 'Le code postal ne peut pas dépasser 20 caractères.',
            
            'pays.string' => 'Le pays doit être une chaîne de caractères.',
            'pays.max' => 'Le nom du pays ne peut pas dépasser 100 caractères.',
            
            // Contact
            'telephone.required' => 'Le numéro de téléphone est obligatoire.',
            'telephone.string' => 'Le numéro de téléphone doit être une chaîne de caractères.',
            'telephone.max' => 'Le numéro de téléphone ne peut pas dépasser 20 caractères.',
            
            'email_commercial.email' => 'L\'adresse email commerciale doit être valide.',
            'email_commercial.max' => 'L\'adresse email ne peut pas dépasser 150 caractères.',
            
            'site_web.url' => 'Le site web doit être une URL valide.',
            'site_web.max' => 'L\'URL du site web ne peut pas dépasser 200 caractères.',
            
            'description.string' => 'La description doit être une chaîne de caractères.',
            
            // Logo
            'logo.image' => 'Le logo doit être une image.',
            'logo.mimes' => 'Le logo doit être au format JPEG, PNG, JPG ou GIF.',
            'logo.max' => 'La taille du logo ne peut pas dépasser 2MB.',
            
            // Documents
            'documents.required' => 'Au moins un document justificatif est requis.',
            'documents.array' => 'Les documents doivent être fournis sous forme de liste.',
            'documents.min' => 'Au moins un document justificatif est requis.',
            
            'documents.*.type_document.required' => 'Le type de document est obligatoire pour chaque document.',
            'documents.*.type_document.in' => 'Le type de document sélectionné n\'est pas valide.',
            
            'documents.*.nom_document.required' => 'Le nom du document est obligatoire.',
            'documents.*.nom_document.string' => 'Le nom du document doit être une chaîne de caractères.',
            'documents.*.nom_document.max' => 'Le nom du document ne peut pas dépasser 200 caractères.',
            
            'documents.*.date_emission.date' => 'La date d\'émission doit être une date valide.',
            
            'documents.*.date_expiration.date' => 'La date d\'expiration doit être une date valide.',
            'documents.*.date_expiration.after' => 'La date d\'expiration doit être postérieure à la date d\'émission.',
            
            'documents.*.file.required' => 'Le fichier du document est obligatoire.',
            'documents.*.file.file' => 'Le document doit être un fichier valide.',
            'documents.*.file.mimes' => 'Les documents doivent être aux formats PDF, JPG, JPEG ou PNG.',
            'documents.*.file.max' => 'Chaque document ne peut pas dépasser 5MB.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Veuillez corriger les erreurs dans le formulaire avant de soumettre.',
            'errors' => $validator->errors()
        ], 422));
    }
}
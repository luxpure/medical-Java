<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class RegisterUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nom' => [
                'required',
                'string',
                'min:2',
                'max:255',
                'regex:/^[a-zA-ZÀ-ÿ\s\-\']+$/'
            ],
            'prenom' => [
                'required',
                'string',
                'min:2',
                'max:255',
                'regex:/^[a-zA-ZÀ-ÿ\s\-\']+$/'
            ],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                'unique:users,email'
            ],
            'telephone' => [
                'required',
                'string',
                'regex:/^\+?[0-9\s\-]{8,20}$/',
                'unique:users,telephone'
            ],
            'password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
                'regex:/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/'
            ],
            'role' => [
                'required',
                'string',
                'in:hotel,agence'
            ]
        ];
    }

    public function messages(): array
    {
        return [
            // Nom
            'nom.required' => 'Le nom est requis.',
            'nom.min' => 'Le nom doit contenir au moins 2 caractères.',
            'nom.max' => 'Le nom ne doit pas dépasser 255 caractères.',
            'nom.regex' => 'Le nom ne peut contenir que des lettres, espaces, tirets et apostrophes.',

            // Prénom
            'prenom.required' => 'Le prénom est requis.',
            'prenom.min' => 'Le prénom doit contenir au moins 2 caractères.',
            'prenom.max' => 'Le prénom ne doit pas dépasser 255 caractères.',
            'prenom.regex' => 'Le prénom ne peut contenir que des lettres, espaces, tirets et apostrophes.',

            // Email
            'email.required' => 'L\'adresse email est requise.',
            'email.email' => 'Le format de l\'email est invalide.',
            'email.max' => 'L\'email ne doit pas dépasser 255 caractères.',
            'email.unique' => 'Cette adresse email est déjà utilisée.',

            // Téléphone
            'telephone.required' => 'Le numéro de téléphone est requis.',
            'telephone.regex' => 'Le format du téléphone est invalide (ex: +212 6 12 34 56 78).',
            'telephone.unique' => 'Ce numéro de téléphone est déjà utilisé.',

            // Mot de passe
            'password.required' => 'Le mot de passe est requis.',
            'password.min' => 'Le mot de passe doit contenir au moins 8 caractères.',
            'password.confirmed' => 'Les mots de passe ne correspondent pas.',
            'password.regex' => 'Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre.',

            // Rôle
            'role.required' => 'Veuillez sélectionner un type de compte.',
            'role.in' => 'Le type de compte sélectionné est invalide.'
        ];
    }

    public function attributes(): array
    {
        return [
            'nom' => 'nom',
            'prenom' => 'prénom',
            'email' => 'adresse email',
            'telephone' => 'numéro de téléphone',
            'password' => 'mot de passe',
            'password_confirmation' => 'confirmation du mot de passe',
            'role' => 'type de compte'
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('email')) {
            $this->merge(['email' => strtolower(trim($this->email))]);
        }

        if ($this->has('telephone')) {
            $this->merge(['telephone' => trim($this->telephone)]);
        }

        if ($this->has('nom')) {
            $this->merge(['nom' => trim($this->nom)]);
        }

        if ($this->has('prenom')) {
            $this->merge(['prenom' => trim($this->prenom)]);
        }
    }

    /**
     * 🔥 SOLUTION 1 : Message spécifique si une seule erreur
     */
    protected function failedValidation(Validator $validator)
    {
        $errors = $validator->errors();
        
        // Formater les erreurs (prendre le premier message par champ)
        $formattedErrors = [];
        foreach ($errors->messages() as $field => $messages) {
            $formattedErrors[$field] = $messages[0];
        }

        $errorCount = count($formattedErrors);

        // 🔥 SI UNE SEULE ERREUR : Utiliser le message spécifique
        if ($errorCount === 1) {
            $globalMessage = reset($formattedErrors); // Prendre la première (et unique) erreur
        } else {
            // Sinon message générique avec compteur
            $globalMessage = "{$errorCount} erreurs ont été détectées dans le formulaire.";
        }

        throw new HttpResponseException(
            response()->json([
                'success' => false,
                'message' => $globalMessage,
                'errors' => $formattedErrors
            ], 422)
        );
    }
}
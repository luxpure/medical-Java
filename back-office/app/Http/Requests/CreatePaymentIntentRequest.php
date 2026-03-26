<?php
// app/Http/Requests/CreatePaymentIntentRequest.php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreatePaymentIntentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Ajouter logique d'autorisation si nécessaire
    }

    public function rules(): array
    {
        return [
            'reservation.chambre_id' => 'required|integer|exists:chambres,chambre_id',
            'reservation.date_debut' => 'required|date|after_or_equal:today',
            'reservation.date_fin' => 'required|date|after:reservation.date_debut',
            'reservation.montant_ttc' => 'required|numeric|min:0',
            'client.email' => 'required|email',
            'client.nom' => 'required|string|max:255',
        ];
    }

    public function messages(): array
    {
        return [
            'reservation.chambre_id.required' => 'L\'identifiant de la chambre est requis',
            'reservation.chambre_id.exists' => 'La chambre sélectionnée n\'existe pas',
            'reservation.date_debut.after_or_equal' => 'La date de début doit être aujourd\'hui ou plus tard',
            'reservation.date_fin.after' => 'La date de fin doit être après la date de début',
            'client.email.required' => 'L\'email du client est requis',
        ];
    }
}
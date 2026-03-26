<?php

namespace App\Http\Requests\Hotel;

use Illuminate\Foundation\Http\FormRequest;

class UpdateReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && $this->user()->hotel;
    }

    public function rules(): array
    {
        return [
            // ✅ REMPLACER les anciens champs par les nouveaux
            'prenom'           => 'sometimes|required|string|max:255',
            'nom'              => 'sometimes|required|string|max:255',
            'email'            => 'sometimes|required|email|max:255',
            'telephone'        => 'sometimes|required|string|max:50',
            'adresse'          => 'nullable|string|max:255',
            'ville'            => 'nullable|string|max:255',
            'pays'             => 'nullable|string|max:255',
            'CNI'              => 'nullable|string|max:255',
            'date_naissance'   => 'nullable|date',
            
            'chambre_id'       => 'sometimes|required|integer|exists:chambres,chambre_id',
            'nombre_personnes' => 'sometimes|required|integer|min:1',
            'date_debut'       => 'sometimes|required|date',
            'date_fin'         => 'sometimes|required|date|after:date_debut',
            'notes'            => 'nullable|string',
            'statut'           => 'sometimes|required|in:en_attente,confirmée,annulée,check-in,check-out',
        ];
    }

    public function messages(): array
    {
        return [
            'date_fin.after' => 'La date de fin doit être après la date de début.',
        ];
    }
}
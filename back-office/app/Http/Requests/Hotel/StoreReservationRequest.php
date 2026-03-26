<?php

namespace App\Http\Requests\Hotel;

use Illuminate\Foundation\Http\FormRequest;

class StoreReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Autorise uniquement les utilisateurs ayant un hôtel
        //return $this->user() && $this->user()->hotel;
        return true;
    }

    public function rules(): array
    {
         return [
            'prenom'           => 'nullable|string|max:100',
            'nom'              => 'nullable|string|max:100',
            'email'            => 'nullable|email',
            'telephone'        => 'nullable|string|max:20',
            'adresse'          => 'nullable|string|max:255',
            'ville'            => 'nullable|string|max:100',
            'pays'             => 'nullable|string|max:100',
            'date_naissance'   => 'nullable|date',
            'CNI'              => 'nullable|string|max:50|unique:clients,CNI',
            'chambre_id'       => 'nullable|exists:chambres,chambre_id',
            'date_debut'       => 'nullable|date',
            'date_fin'         => 'nullable|date|after:date_debut',
            'nombre_personnes' => 'nullable|integer|min:1',
            'notes'            => 'nullable|string',
        ];
    }

    public function messages(): array
    {
        return [
            'date_fin.after' => 'La date de fin doit être après la date de début.',
        ];
    }
}

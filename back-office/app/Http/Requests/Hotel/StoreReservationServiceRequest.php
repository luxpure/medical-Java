<?php

namespace App\Http\Requests\Hotel;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreReservationServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // 🔥 Réservation optionnelle
            'reservation_id' => 'nullable|exists:reservations,reservation_id',
            
            // 🔥 Si pas de reservation_id, infos client requises
            'client_name' => 'required_without:reservation_id|string|max:255',
            'client_email' => 'required_without:reservation_id|email|max:255',
            'client_phone' => 'required_without:reservation_id|string|max:20',
            
            // Service
            'service_id' => 'required|exists:hotel_services,services_id',
            'service_date' => 'required|date|after_or_equal:today',
            'service_time' => 'nullable|date_format:H:i',
            'quantity' => 'nullable|integer|min:1|max:100',
            
            // Optionnel
            'special_requests' => 'nullable|string|max:1000',
            'notes' => 'nullable|string|max:1000',
        ];
    }

    public function messages(): array
    {
        return [
            'reservation_id.exists' => 'Cette réservation n\'existe pas.',
            'client_name.required_without' => 'Le nom du client est requis si aucune réservation n\'est associée.',
            'client_email.required_without' => 'L\'email du client est requis si aucune réservation n\'est associée.',
            'client_phone.required_without' => 'Le téléphone du client est requis si aucune réservation n\'est associée.',
            'service_date.after_or_equal' => 'La date doit être aujourd\'hui ou dans le futur.',
        ];
    }
}
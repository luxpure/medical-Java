<?php

namespace App\Http\Requests\Hotel;

use Illuminate\Foundation\Http\FormRequest;

class ChangeStatusReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && $this->user()->hotel;
    }

    public function rules(): array
    {
        return [
            'statut' => 'required|in:en_attente,confirmée,annulée,check-in,check-out',
        ];
    }

    public function messages(): array
    {
        return [
            'statut.in' => 'Le statut doit être valide : en_attente, confirmée, annulée, check-in, check-out.',
        ];
    }
}

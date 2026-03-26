<?php

namespace App\Http\Requests\notification;

use Illuminate\Foundation\Http\FormRequest;

class CreateNotificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Seuls les admins peuvent créer des notifications manuelles
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'user_id' => 'required|exists:users,idUtilisateur',
            'titre' => 'required|string|max:255',
            'message' => 'required|string|max:1000',
            'type' => 'required|in:info,success,warning,error,reservation,reservation_confirmée,reservation_annulée,paiement,message',
            'data' => 'nullable|array',
            'notifiable_type' => 'nullable|string|max:255',
            'notifiable_id' => 'nullable|integer',
        ];
    }

    public function messages(): array
    {
        return [
            'user_id.required' => 'L\'utilisateur destinataire est obligatoire',
            'user_id.exists' => 'L\'utilisateur n\'existe pas',
            'titre.required' => 'Le titre est obligatoire',
            'titre.max' => 'Le titre ne peut pas dépasser 255 caractères',
            'message.required' => 'Le message est obligatoire',
            'message.max' => 'Le message ne peut pas dépasser 1000 caractères',
            'type.required' => 'Le type est obligatoire',
            'type.in' => 'Type de notification invalide',
        ];
    }
}
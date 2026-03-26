<?php

namespace App\Http\Requests\Hotel;

use Illuminate\Foundation\Http\FormRequest;

/**
 * CreateManualPaymentRequest
 */
class CreateManualPaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'facture_id' => 'required|exists:factures,facture_id',
            'montant' => 'required|numeric|min:0.01',
            'methode' => 'required|in:espèces,chèque,virement,carte_bancaire',
            'transaction_ref' => 'nullable|string|max:255|unique:paiements,transaction_ref',
            'meta' => 'nullable|array',
        ];
    }

    public function messages(): array
    {
        return [
            'facture_id.required' => 'La facture est obligatoire',
            'facture_id.exists' => 'La facture n\'existe pas',
            'montant.required' => 'Le montant est obligatoire',
            'montant.min' => 'Le montant doit être supérieur à 0',
            'methode.required' => 'La méthode de paiement est obligatoire',
            'methode.in' => 'Méthode de paiement invalide',
            'transaction_ref.unique' => 'Cette référence de transaction existe déjà',
        ];
    }
}

/**
 * RefundPaymentRequest
 */
class RefundPaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'montant' => 'nullable|numeric|min:0.01',
            'raison' => 'nullable|string|max:500',
        ];
    }

    public function messages(): array
    {
        return [
            'montant.min' => 'Le montant du remboursement doit être supérieur à 0',
        ];
    }
}
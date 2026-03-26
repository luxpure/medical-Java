<?php

namespace App\Http\Requests\Hotel;

use Illuminate\Foundation\Http\FormRequest;

class StoreServiceRequest extends FormRequest
{
    /**
     * Détermine si l'utilisateur est autorisé à effectuer cette requête
     */
    public function authorize(): bool
    {
        // Autoriser uniquement si l'utilisateur est connecté
        return auth()->check();
    }

    /**
     * Règles de validation
     */
    public function rules(): array
    {
        return [
            'category_id' => 'required|exists:service_categories,id',
            'name' => 'required|string|max:200',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'duration' => 'nullable|integer|min:1',
            'per_person' => 'boolean',
            'max_quantity' => 'nullable|integer|min:1',
            'is_popular' => 'boolean',
            'is_active' => 'boolean',
            'available_days' => 'required|array',
            'available_days.*' => 'string|in:monday,tuesday,wednesday,thursday,friday,saturday,sunday',
            'available_hours' => 'required|array',
            'available_hours.start' => 'required|date_format:H:i',
            'available_hours.end' => 'required|date_format:H:i|after:available_hours.start',
            'images' => 'nullable|array',
            'images.*' => 'image|mimes:jpeg,png,jpg,webp|max:2048',
            'terms_conditions' => 'nullable|string',
        ];
    }

    /**
     * Préparer les données avant validation
     */
    protected function prepareForValidation()
    {
        // Convertir les booléens en vrai boolean
        foreach (['per_person', 'is_popular', 'is_active'] as $field) {
            if ($this->has($field)) {
                $this->merge([
                    $field => filter_var($this->input($field), FILTER_VALIDATE_BOOLEAN),
                ]);
            }
        }

        // Décoder JSON si nécessaire
        foreach (['available_days', 'available_hours'] as $field) {
            if ($this->has($field) && is_string($this->input($field))) {
                $this->merge([
                    $field => json_decode($this->input($field), true),
                ]);
            }
        }
    }
}

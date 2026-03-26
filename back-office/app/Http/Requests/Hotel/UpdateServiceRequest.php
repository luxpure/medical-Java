<?php

namespace App\Http\Requests\Hotel;

use Illuminate\Foundation\Http\FormRequest;

class UpdateServiceRequest extends FormRequest
{
    /**
     * Détermine si l'utilisateur est autorisé à effectuer cette requête
     */
    public function authorize(): bool
    {
        return auth()->check();
    }

    /**
     * Règles de validation pour la mise à jour
     */
    public function rules(): array
    {
        return [
            'category_id' => 'sometimes|required|exists:service_categories,id',
            'name' => 'sometimes|required|string|max:200',
            'description' => 'nullable|string',
            'price' => 'sometimes|required|numeric|min:0',
            'duration' => 'nullable|integer|min:1',
            'per_person' => 'boolean',
            'max_quantity' => 'nullable|integer|min:1',
            'is_popular' => 'boolean',
            'is_active' => 'boolean',
            'available_days' => 'sometimes|required|array',
            'available_days.*' => 'string|in:monday,tuesday,wednesday,thursday,friday,saturday,sunday',
            'available_hours' => 'sometimes|required|array',
            'available_hours.start' => 'required_with:available_hours|date_format:H:i',
            'available_hours.end' => 'required_with:available_hours|date_format:H:i|after:available_hours.start',
            'images' => 'nullable|array',
            'images.*' => 'image|mimes:jpeg,png,jpg,webp|max:2048',
            'keep_images' => 'nullable|array',
            'keep_images.*' => 'string',
            'terms_conditions' => 'nullable|string',
        ];
    }

    /**
     * Préparer les données avant validation
     */
    protected function prepareForValidation()
    {
        // Convertir les booléens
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

        // Décoder keep_images si c'est une string JSON
        if ($this->has('keep_images') && is_string($this->input('keep_images'))) {
            $this->merge([
                'keep_images' => json_decode($this->input('keep_images'), true),
            ]);
        }
    }
}

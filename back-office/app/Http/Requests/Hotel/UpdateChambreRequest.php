<?php

namespace App\Http\Requests\Hotel;

use Illuminate\Foundation\Http\FormRequest;

class UpdateChambreRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
       //return auth()->check() && auth()->user()->role === 'hotel';
       return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        //$chambreId = $this->route('chambre'); // récupère l'id de la chambre depuis la route

        return [
            'numero_chambre' => 'required|string',
            'type_chambre_id'=> 'required|integer|exists:type_chambres,id',
            'prix_nuitee'    => 'required|numeric|min:0',
            'capacite'       => 'required|integer|min:1',
            'superficie'     => 'required|numeric|min:0',
            'idHotel'        => 'required|integer',
            'statut'        =>'required|string',
            'equipements'            => 'array',
            'equipements.*'          => 'integer',
              'images' => 'nullable|array', // ✅ Ajout de nullable
             
        ];
    }
}

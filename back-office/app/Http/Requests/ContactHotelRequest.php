<?php
namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Http;

class ContactHotelRequest extends FormRequest
{
    public function authorize(): bool 
    { 
        return true; 
    }

    public function rules(): array
    {
        return [
            'nom' => 'required|string|max:100',
            'email' => 'required|email|max:150',
            'telephone' => 'nullable|string|max:20',
            'hotel_id' => 'required|exists:hotels,idHotel',
            'type_demande' => 'required|in:information,reservation,modification,annulation,reclamation,autre',
            'sujet' => 'required|string|max:200',
            'message' => 'required|string|min:10',
            'date_arrivee' => 'nullable|date',
            'date_depart' => 'nullable|date|after_or_equal:date_arrivee',
            'nombre_personnes' => 'nullable|integer|min:1',
            //'statut' => 'required|in:nouveau,lu,en_cours,repondu,clos,archive',
            'recaptcha_token' => 'required|string' // ✅ Changé ici
        ];
    }

    /**
     * ✅ VALIDATION PERSONNALISÉE DU RECAPTCHA
     */
    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            $token = $this->input('recaptcha_token');
            
            if (!$this->verifyRecaptcha($token)) {
                $validator->errors()->add('recaptcha_token', 'La vérification reCAPTCHA a échoué.');
            }
        });
    }

    /**
     * ✅ VÉRIFICATION RECAPTCHA V3
     */
    private function verifyRecaptcha(string $token): bool
    {
        try {
            $response = Http::asForm()->post('https://www.google.com/recaptcha/api/siteverify', [
                'secret' => config('services.recaptcha.secret_key'),
                'response' => $token,
                'remoteip' => $this->ip()
            ]);

            $result = $response->json();

            // ✅ Score minimum de 0.5 pour v3
            return $result['success'] === true && 
                   ($result['score'] ?? 0) >= 0.5 &&
                   $result['action'] === 'contact_form';

        } catch (\Exception $e) {
            \Log::error('Erreur reCAPTCHA: ' . $e->getMessage());
            return false;
        }
    }

    public function messages(): array
    {
        return [
            'recaptcha_token.required' => 'La vérification de sécurité est requise.',
        ];
    }
}
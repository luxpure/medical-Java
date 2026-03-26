<?php
// app/Http/Requests/CreateReservationRequest.php

namespace App\Http\Requests\Agence;

use Illuminate\Foundation\Http\FormRequest;

class CreateReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // Client
            'client.nom' => 'required|string|max:255',
            'client.prenom' => 'required|string|max:255',
            'client.email' => 'required|email|max:255',
            'client.telephone' => 'required|string|max:20',
            'client.nationalite' => 'nullable|string|max:2',
            'client.date_naissance' => 'nullable|date',
            'client.CNI' => 'nullable|string|max:255',
            'client.type_document' => 'nullable|in:CNI,passport,driver_license',
            'client.notes' => 'nullable|string',
            'client.preferences' => 'nullable|string',


            // Réservation
            'reservation.chambre_id' => 'required|integer|exists:chambres,chambre_id',
            'reservation.date_debut' => 'required|date',
            'reservation.date_fin' => 'required|date|after:reservation.date_debut',
            'reservation.nombre_personnes' => 'required|integer|min:1',
            'reservation.nombre_nuits' => 'required|integer|min:1',

            'reservation.montant_ht' => 'required|numeric|min:0',
            'reservation.montant_tva' => 'required|numeric|min:0',
            'reservation.montant_ttc' => 'required|numeric|min:0',

            'reservation.montant_commission_agence' => 'nullable|numeric|min:0',
            'reservation.montant_commission_plateforme' => 'nullable|numeric|min:0',
            'reservation.montant_reversement_hotel' => 'nullable|numeric|min:0',

            'reservation.prix_nuitee_ht' => 'nullable|numeric|min:0',
            'reservation.prix_nuitee_ttc' => 'nullable|numeric|min:0',

            'reservation.mode_paiement' => 'required|string',
            'reservation.date_confirmation'=>'required|date',
            'reservation.statut' => 'required|string',
            'reservation.source_reservation' => 'nullable|string',

            'reservation.detail_calcul' => 'nullable|string',
            'reservation.notes' => 'nullable|string',
            'reservation.politique_paiement'=>'nullable|string',


            // Services (optionnel)
            'services' => 'nullable|array',
            'services.*.service_id' => 'required|integer|exists:hotel_services,services_id',
            'services.*.quantity' => 'required|integer|min:1',
            'services.*.unit_price' => 'required|numeric|min:0',
            'services.*.total_price' => 'nullable|numeric|min:0',
            'services.*.service_date' => 'nullable|date',
            'services.*.service_time' => 'nullable|string',
            'services.*.status'=>'required|string',
            'services.*.notes'=>'nullable|string',

            // Facture
            'facture' => 'required|array',
            'facture.nature' => 'required|string|in:finale,proforma',
            'facture.version' => 'required|integer|min:1',
            'facture.montant_total' => 'required|numeric|min:0',
            'facture.montant_ht' => 'required|numeric|min:0',
            'facture.montant_tva' => 'required|numeric|min:0',
            'facture.taux_tva' => 'required|numeric|min:0',
            'facture.montant_taxe_sejour' => 'required|numeric|min:0',
            'facture.montant_frais_service' => 'required|numeric|min:0',
            'facture.montant_commission' => 'required|numeric|min:0',
            'facture.taux_commission_plateforme' => 'required|numeric|min:0',
            'facture.taux_commission_agence' => 'required|numeric|min:0',
            'facture.montant_commission_agence' => 'required|numeric|min:0',
            'facture.montant_reversé' => 'required|numeric|min:0',
            'facture.currency' => 'required|string|size:3',
            'facture.statut' => 'required|string|in:payée,en_attente,annulée',
            'facture.type_facture' => 'required|string|in:agence,client',
            'facture.date_facture' => 'required|date',
            'facture.detail_tarification' => 'nullable|string',
            'facture.notes' => 'nullable|string',

            //historique
            'historique' => 'nullable|array',
            'historique.*.action' => 'required|string',
            'historique.*.montant_avant' => 'required|numeric',
            'historique.*.montant_apres' => 'required|numeric',
            'historique.*.parametres_appliques' => 'nullable|string',
            'historique.*.effectue_par' => 'nullable|string',

            // Paiement
            'payment.payment_intent_id' => 'required|string',
            'payment.transaction_id' => 'required|string',
            'payment.status' => 'required|in:succeeded',
            'payment.amount' => 'required|numeric|min:0',
            'payment.currency' => 'required|string|size:3',
            'payment.payment_method' => 'required|string',
            'payment.payment_date' => 'required|date',
            'payment.stripe_metadata' => 'nullable|array',
        ];
    }

    public function messages(): array
    {
        return [
            'client.nom.required' => 'Le nom du client est requis',
            'client.email.required' => 'L\'email est requis',
            'client.email.email' => 'L\'email n\'est pas valide',
            'reservation.chambre_id.exists' => 'La chambre sélectionnée n\'existe pas',
            'reservation.date_fin.after' => 'La date de fin doit être après la date de début',
            'payment.payment_intent_id.required' => 'L\'identifiant de paiement est requis',
            'payment.status.in' => 'Le paiement doit être confirmé',
        ];
    }
}
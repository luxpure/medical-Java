<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class ReservationResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'reservation_id'   => $this->reservation_id,
            'reference'        => $this->reference,
            'nombre_personnes' => $this->nombre_personnes,
            'date_debut'       => $this->date_debut,
            'date_fin'         => $this->date_fin,
            'statut'           => $this->statut,
            'source'           => $this->source_reservation,
            'mode_paiement'    => $this->mode_paiement,
            'notes'            => $this->notes,
            
            // ✅ Montants avec accessor
            'montant_total'    => (float) $this->montant_total,
            'montant_ttc'      => (float) $this->montant_ttc,
            'montant_paye'     => (float) $this->montant_paye,
            'montant_restant'  => (float) $this->montant_restant,
            'statut_paiement'  => $this->statut_paiement,
            
            // ✅ Client
            'client' => $this->whenLoaded('client', function () {
                return [
                    'prenom' => $this->client->prenom,
                    'nom' => $this->client->nom,
                    'email' => $this->client->email,
                    'telephone' => $this->client->telephone,
                    'adresse' => $this->client->adresse,
                    'ville' => $this->client->ville,
                    'pays' => $this->client->pays,
                    'CNI' => $this->client->CNI,
                ];
            }),

            // ✅ Chambre
            'chambre' => $this->whenLoaded('chambre', function () {
                return [
                    'chambre_id' => $this->chambre->chambre_id,
                    'numero_chambre' => $this->chambre->numero_chambre,
                    'prix_nuitee' => (float) $this->chambre->prix_nuitee,
                    'type_chambre' => $this->chambre->typeChambre?->nom ?? 'Standard',
                ];
            }),

            // ✅ Factures
            'factures' => $this->whenLoaded('factures', function () {
                return $this->factures->map(function ($facture) {
                    return [
                        'facture_id' => $facture->facture_id,
                        'numero_facture' => $facture->numero_facture,
                        'nature' => $facture->nature,
                        'statut' => $facture->statut,
                        'montant_total' => (float) ($facture->montant_total ?? $facture->montant_ttc),
                        'montant_ht' => (float) $facture->montant_ht,
                        'montant_tva' => (float) $facture->montant_tva,
                        'montant_taxe_sejour' => (float) ($facture->montant_taxe_sejour ?? 0),
                        'montant_frais_service' => (float) ($facture->montant_frais_service ?? 0),
                        'date_facture' => $facture->date_facture,
                        'currency' => $facture->currency ?? 'MAD',
                    ];
                });
            }),

            // ✅ Paiements
            'paiements' => $this->whenLoaded('paiements', function () {
                return $this->paiements->map(function ($paiement) {
                    return [
                        'paiement_id' => $paiement->paiement_id,
                        'montant' => (float) $paiement->montant,
                        'methode' => $paiement->methode,
                        'statut' => $paiement->statut,
                        'date_paiement' => $paiement->date_paiement,
                        'transaction_ref' => $paiement->transaction_ref,
                    ];
                });
            }),

            // ✅ Services extras avec détails complets
            'services' => $this->whenLoaded('services', function () {
                return $this->services->map(function ($reservationService) {
                    $service = $reservationService->service;
                    $category = $service?->category;
                    
                    return [
                        'service_id' => $reservationService->service_id,
                        'nom' => $service?->name ?? 'Service inconnu',
                        'categorie' => $category?->name ?? 'Non catégorisé',
                        'quantity' => $reservationService->quantity,
                        'unit_price' => (float) $reservationService->unit_price,
                        'total_price' => (float) $reservationService->total_price,
                        'service_date' => $reservationService->service_date,
                        'service_time' => $reservationService->service_time,
                        'status' => $reservationService->status,
                        'per_person' => $service?->per_person ?? false,
                    ];
                });
            }),

            // ✅ Indicateur de présence de services
            'has_services' => $this->whenLoaded('services', function () {
                return $this->services->count() > 0;
            }),

            // ✅ Total des services
            'services_total' => $this->whenLoaded('services', function () {
                return (float) $this->services->sum('total_price');
            }),

            'created_at' => $this->created_at->format('Y-m-d H:i:s'),
            'updated_at' => $this->updated_at->format('Y-m-d H:i:s'),
        ];
    }
}
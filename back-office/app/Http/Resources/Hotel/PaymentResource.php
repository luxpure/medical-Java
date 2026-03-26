<?php

namespace App\Http\Resources\Hotel;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'paiement_id' => $this->paiement_id,
            'montant' => (float) $this->montant,
            'montant_formate' => number_format($this->montant, 2) . ' MAD',
            'methode' => $this->methode,
            'statut' => $this->statut,
            'transaction_ref' => $this->transaction_ref,
            'date_paiement' => $this->date_paiement?->format('Y-m-d H:i:s'),
            'date_paiement_format' => $this->date_paiement?->format('d/m/Y à H:i'),
            'meta' => $this->meta ? json_decode($this->meta, true) : null,
            
            // Relations
            'facture' => $this->whenLoaded('facture', function () {
                return [
                    'facture_id' => $this->facture->facture_id,
                    'montant_total' => (float) $this->facture->montant_total,
                    'montant_paye' => (float) $this->facture->montant_paye,
                    'reservation' =>[
                            'reservation_id' => $this->facture->reservation->reservation_id,
                            'reference' => $this->facture->reservation->reference,
                            'client' => [
                                    'client_id' => $this->facture->reservation->client->client_id,
                                    'nom_complet' => $this->facture->reservation->client->nom . ' ' . $this->facture->reservation->client->prenom,
                                    'nom' => $this->facture->reservation->client->nom,
                                    'prenom' => $this->facture->reservation->client->prenom,
                                    'email' => $this->facture->reservation->client->email,
                                ],
                            'chambre' =>  [
                                    'chambre_id' => $this->facture->reservation->chambre->chambre_id,
                                    'numero_chambre' => $this->facture->reservation->chambre->numero_chambre,
                                ]
                        ]
                ];
            }),
            
            // Timestamps
            'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
            'updated_at' => $this->updated_at?->format('Y-m-d H:i:s'),
            
            // Badges de statut (pour le frontend)
            'statut_badge' => $this->getStatutBadge(),
            'methode_badge' => $this->getMethodeBadge(),
            
            // Actions disponibles
            'actions' => [
                'can_download_recu' => in_array($this->statut, ['réussi', 'remboursé']),
                'can_refund' => $this->statut === 'réussi' && $this->montant > 0,
            ],
        ];
    }

    /**
     * Badge pour le statut
     */
    private function getStatutBadge(): array
    {
        return match($this->statut) {
            'réussi' => [
                'label' => 'Réussi',
                'color' => 'green',
                'class' => 'bg-green-100 text-green-800'
            ],
            'en_attente' => [
                'label' => 'En attente',
                'color' => 'yellow',
                'class' => 'bg-yellow-100 text-yellow-800'
            ],
            'échoué' => [
                'label' => 'Échoué',
                'color' => 'red',
                'class' => 'bg-red-100 text-red-800'
            ],
            'remboursé' => [
                'label' => 'Remboursé',
                'color' => 'blue',
                'class' => 'bg-blue-100 text-blue-800'
            ],
            default => [
                'label' => ucfirst($this->statut),
                'color' => 'gray',
                'class' => 'bg-gray-100 text-gray-800'
            ]
        };
    }

    /**
     * Badge pour la méthode
     */
    private function getMethodeBadge(): array
    {
        $methode = strtolower($this->methode);
        
        return match(true) {
            str_contains($methode, 'espèce') => [
                'label' => 'Espèces',
                'icon' => '💵',
                'color' => 'green'
            ],
            str_contains($methode, 'stripe') || str_contains($methode, 'carte') => [
                'label' => 'Carte bancaire',
                'icon' => '💳',
                'color' => 'blue'
            ],
            str_contains($methode, 'cheque') || str_contains($methode, 'chèque') => [
                'label' => 'Chèque',
                'icon' => '📝',
                'color' => 'orange'
            ],
            str_contains($methode, 'virement') => [
                'label' => 'Virement',
                'icon' => '🏦',
                'color' => 'purple'
            ],
            str_contains($methode, 'hotel') => [
                'label' => 'À l\'hôtel',
                'icon' => '🏨',
                'color' => 'indigo'
            ],
            default => [
                'label' => ucfirst($this->methode),
                'icon' => '💰',
                'color' => 'gray'
            ]
        };
    }
}
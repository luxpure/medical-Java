<?php

namespace App\Http\Resources\notification;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'notification_id' => $this->notification_id,
            'titre' => $this->titre,
            'message' => $this->message,
            'type' => $this->type,
            'status' => $this->status,
            'is_read' => $this->isRead(),
            'read_at' => $this->read_at?->format('Y-m-d H:i:s'),
            'data' => $this->data,
            
            // Expéditeur
            'sender' => $this->whenLoaded('sender', function () {
                return [
                    'id' => $this->sender->idUtilisateur,
                    'nom_complet' => trim($this->sender->nom . ' ' . $this->sender->prenom),
                    'nom' => $this->sender->nom,
                    'prenom' => $this->sender->prenom,
                    'email' => $this->sender->email,
                ];
            }),
            
            // Relation polymorphique
            'notifiable' => $this->whenLoaded('notifiable', function () {
                return [
                    'type' => $this->notifiable_type,
                    'id' => $this->notifiable_id,
                    'data' => $this->notifiable,
                ];
            }),
            
            // Timestamps
            'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
            'created_at_human' => $this->created_at?->diffForHumans(),
            'updated_at' => $this->updated_at?->format('Y-m-d H:i:s'),
            
            // Badge de type
            'type_badge' => $this->getTypeBadge(),
        ];
    }

    /**
     * Badge visuel pour le type de notification
     */
    private function getTypeBadge(): array
    {
        return match($this->type) {
            'success' => [
                'label' => 'Succès',
                'color' => 'green',
                'icon' => '✅',
                'class' => 'bg-green-100 text-green-800'
            ],
            'warning' => [
                'label' => 'Attention',
                'color' => 'yellow',
                'icon' => '⚠️',
                'class' => 'bg-yellow-100 text-yellow-800'
            ],
            'error' => [
                'label' => 'Erreur',
                'color' => 'red',
                'icon' => '❌',
                'class' => 'bg-red-100 text-red-800'
            ],
            'reservation' => [
                'label' => 'Réservation',
                'color' => 'blue',
                'icon' => '🏨',
                'class' => 'bg-blue-100 text-blue-800'
            ],
            'reservation_confirmée' => [
                'label' => 'Confirmée',
                'color' => 'green',
                'icon' => '✓',
                'class' => 'bg-green-100 text-green-800'
            ],
            'reservation_annulée' => [
                'label' => 'Annulée',
                'color' => 'red',
                'icon' => '✕',
                'class' => 'bg-red-100 text-red-800'
            ],
            'paiement' => [
                'label' => 'Paiement',
                'color' => 'purple',
                'icon' => '💰',
                'class' => 'bg-purple-100 text-purple-800'
            ],
            'message' => [
                'label' => 'Message',
                'color' => 'indigo',
                'icon' => '💬',
                'class' => 'bg-indigo-100 text-indigo-800'
            ],
            default => [
                'label' => 'Info',
                'color' => 'gray',
                'icon' => 'ℹ️',
                'class' => 'bg-gray-100 text-gray-800'
            ]
        };
    }
}
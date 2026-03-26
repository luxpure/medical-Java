<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Queue\SerializesModels;

class RealTimeNotification implements ShouldBroadcast
{
    use InteractsWithSockets, SerializesModels;

    public $notification;
    public $userId;
    public $unreadCount;
    public $channelType;

    /**
     * @param array $notification  Contenu de la notification
     * @param int   $userId        Identifiant de l’utilisateur cible
     * @param int   $unreadCount   Nombre de notifications non lues
     * @param string $channelType  Type de canal (ex: user, hotel, admin...)
     */
    public function __construct(array $notification, int $userId, int $unreadCount, string $channelType = 'user')
    {
        $this->notification = $notification;
        $this->userId = $userId;
        $this->unreadCount = $unreadCount;
        $this->channelType = $channelType;
    }

    /**
     * Détermine sur quel canal la notification est diffusée.
     * Exemple : "user.notifications.5" ou "hotel.notifications.3"
     */
    public function broadcastOn(): Channel
    {
        return new PrivateChannel("{$this->channelType}.notifications.". $this->userId);
    }

    /**
     * Nom de l’événement côté frontend
     */
    public function broadcastAs(): string
    {
        return 'notification.new';
    }

    /**
     * Données envoyées à l’écouteur frontend (React, par exemple)
     */
    public function broadcastWith(): array
    {
        return [
            'notification' => $this->notification,
            'unread_count' => $this->unreadCount,
            'timestamp' => now()->toISOString(),
        ];
    }
}

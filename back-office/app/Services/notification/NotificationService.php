<?php

namespace App\Services\notification;

use App\Events\RealTimeNotification;
use App\Models\Notification;
use App\Models\Reservation;
use Illuminate\Support\Facades\DB;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class NotificationService
{
    /**
     * Types de notifications valides
     */
    private const TYPES_VALIDES = [
        'info',
        'success',
        'warning',
        'error',
        'reservation',
        'reservation_externe',
        'reservation_confirmée',
        'reservation_annulée',
        'paiement',
        'message',
    ];

    /**
     * Récupérer les notifications avec filtres et pagination
     */
    public function getUserNotifications(
        int $userId,
        int $perPage = 20,
        ?string $type = null,
        bool $unreadOnly = false
    ): LengthAwarePaginator {
        $query = Notification::with([
                'sender:idUtilisateur,nom,prenom,email',
                'notifiable'
            ])
            ->where('idUtilisateur', $userId);

        // Filtres
        if ($unreadOnly) {
            $query->unread();
        }

        if ($type && in_array($type, self::TYPES_VALIDES)) {
            $query->where('type', $type);
        }

        return $query->latest()
                    ->paginate($perPage);
    }

    /**
     * Créer une notification avec diffusion temps réel
     */
    public function createNotification(array $data): Notification
    {
        return DB::transaction(function () use ($data) {
            $notification = Notification::create([
                'idUtilisateur' => $data['user_id'],
                'sender_id' => $data['sender_id'] ?? null,
                'type' => $data['type'] ?? 'info',
                'status' => 'sent',
                'titre' => $data['titre'],
                'message' => $data['message'],
                'data' => $data['data'] ?? null,
                'notifiable_type' => $data['notifiable_type'] ?? null,
                'notifiable_id' => $data['notifiable_id'] ?? null,
            ]);

            $this->broadcastNotification($notification);

            return $notification->fresh(['sender']);
        });
    }

    /**
     * Méthode simplifiée pour envoyer une notification
     */
    public function send(
        int $userId,
        string $titre,
        string $message,
        string $type = 'info',
        ?int $senderId = null,
        ?array $data = null,
        ?string $notifiableType = null,
        ?int $notifiableId = null
    ): Notification {
        return $this->createNotification([
            'user_id' => $userId,
            'titre' => $titre,
            'message' => $message,
            'type' => $type,
            'sender_id' => $senderId,
            'data' => $data,
            'notifiable_type' => $notifiableType,
            'notifiable_id' => $notifiableId,
        ]);
    }

    /**
     * Créer plusieurs notifications en masse
     */
    public function createBulkNotifications(array $usersData): void
    {
        if (empty($usersData)) {
            return;
        }

        DB::transaction(function () use ($usersData) {
            $notifications = [];
            $now = now();

            foreach ($usersData as $data) {
                if (empty($data['user_id'])) {
                    continue;
                }

                $notifications[] = [
                    'idUtilisateur' => $data['user_id'],
                    'sender_id' => $data['sender_id'] ?? null,
                    'type' => $data['type'] ?? 'info',
                    'status' => 'sent',
                    'titre' => $data['titre'],
                    'message' => $data['message'],
                    'data' => isset($data['data']) ? json_encode($data['data']) : null,
                    'notifiable_type' => $data['notifiable_type'] ?? null,
                    'notifiable_id' => $data['notifiable_id'] ?? null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            if (!empty($notifications)) {
                Notification::insert($notifications);
                
                // Diffusion temps réel pour chaque utilisateur
                $this->broadcastBulkNotifications($usersData);
            }
        });
    }

    /**
     * Marquer une notification comme lue
     */
    public function markAsRead(int $notificationId, int $userId): bool
    {
        return DB::transaction(function () use ($notificationId, $userId) {
            $notification = Notification::where('notification_id', $notificationId)
                ->where('idUtilisateur', $userId)
                ->whereNull('read_at')
                ->first();

            if (!$notification) {
                return false;
            }

            $notification->update([
                'status' => 'read',
                'read_at' => now(),
            ]);

            $this->broadcastReadUpdate($userId);

            return true;
        });
    }

    /**
     * Marquer toutes les notifications comme lues
     */
    public function markAllAsRead(int $userId): int
    {
        return DB::transaction(function () use ($userId) {
            $count = Notification::where('idUtilisateur', $userId)
                ->unread()
                ->update([
                    'status' => 'read',
                    'read_at' => now(),
                ]);

            if ($count > 0) {
                $this->broadcastReadUpdate($userId, true);
            }

            return $count;
        });
    }

    /**
     * Supprimer une notification
     */
    public function deleteNotification(int $notificationId, int $userId): bool
    {
        $notification = Notification::where('notification_id', $notificationId)
            ->where('idUtilisateur', $userId)
            ->first();

        if (!$notification) {
            return false;
        }

        $deleted = $notification->delete();

        if ($deleted) {
            $this->broadcastReadUpdate($userId);
        }

        return $deleted;
    }

    /**
     * Statistiques des notifications
     */
    public function getUserNotificationStats(int $userId): array
    {
        $baseQuery = Notification::where('idUtilisateur', $userId);

        return [
            'total' => (clone $baseQuery)->count(),
            'unread' => (clone $baseQuery)->unread()->count(),
            'read' => (clone $baseQuery)->whereNotNull('read_at')->count(),
            'by_type' => (clone $baseQuery)
                ->select('type', DB::raw('count(*) as count'))
                ->groupBy('type')
                ->get()
                ->pluck('count', 'type')
                ->toArray(),
        ];
    }


    /**
     * Notification pour une nouvelle réservation (en attente)
     */
    public function notifyNewReservation(Reservation $reservation): void
    {
        $hotel = $reservation->chambre->hotel;
        $hotelUserId = $hotel->idUtilisateur;

        $this->send(
            $hotelUserId,
            'Nouvelle Réservation',
            sprintf(
                'Nouvelle demande de réservation %s pour la chambre %s',
                $reservation->reference,
                $reservation->chambre->numero_chambre
            ),
            'reservation', // ou 'reservation_externe' selon votre logique
            null,
            [
                'reservation_id' => $reservation->reservation_id,
                'reference' => $reservation->reference,
                'montant' => $reservation->montant_total,
                'date_debut' => $reservation->date_debut,
            ],
            Reservation::class,
            $reservation->reservation_id
        );
    }

    /**
     * Notifications spécifiques - Réservation confirmée
     */
    public function notifyReservationConfirmed(Reservation $reservation): void
    {
        $hotelUserId = $reservation->chambre->hotel->idUtilisateur;

        $this->send(
            $hotelUserId,
            'Réservation confirmée',
            sprintf(
                'La réservation %s de %s a été confirmée',
                $reservation->reference,
                $reservation->client->nom_complet ?? 'Client'
            ),
            'reservation_confirmée',
            null,
            [
                'reservation_id' => $reservation->reservation_id,
                'reference' => $reservation->reference,
                'client' => $reservation->client->nom_complet ?? '',
                'chambre' => $reservation->chambre->numero_chambre ?? '',
            ],
            Reservation::class,
            $reservation->reservation_id
        );
    }

    /**
     * Notifications spécifiques - Réservation annulée
     */
    public function notifyReservationCancelled(Reservation $reservation): void
    {
        $hotelUserId = $reservation->chambre->hotel->idUtilisateur ?? null;

        if (!$hotelUserId) {
            return;
        }

        $this->send(
            $hotelUserId,
            'Réservation annulée',
            sprintf(
                'La réservation %s de %s a été annulée',
                $reservation->reference,
                $reservation->client->nom_complet ?? 'Client'
            ),
            'reservation_annulée',
            null,
            [
                'reservation_id' => $reservation->reservation_id,
                'reference' => $reservation->reference,
                'client' => $reservation->client->nom_complet ?? '',
                'chambre' => $reservation->chambre->numero_chambre ?? '',
            ],
            Reservation::class,
            $reservation->reservation_id
        );
    }

    /**
     * Diffuser une notification en temps réel
     */
    private function broadcastNotification(Notification $notification): void
    {
        $unreadCount = Notification::where('idUtilisateur', $notification->idUtilisateur)
            ->unread()
            ->count();

        event(new RealTimeNotification([
            'notification_id' => $notification->notification_id,
            'titre' => $notification->titre,
            'message' => $notification->message,
            'type' => $notification->type,
            'data' => $notification->data,
            'sender' => $notification->sender ? [
                'nom' => $notification->sender->nom,
                'prenom' => $notification->sender->prenom,
            ] : null,
            'created_at' => $notification->created_at->toISOString(),
        ], $notification->idUtilisateur, $unreadCount, 'user'));
    }

    /**
     * Diffuser les notifications en masse
     */
    private function broadcastBulkNotifications(array $usersData): void
    {
        foreach ($usersData as $data) {
            if (empty($data['user_id'])) {
                continue;
            }

            $unreadCount = Notification::where('idUtilisateur', $data['user_id'])
                ->unread()
                ->count();

            event(new RealTimeNotification([
                'titre' => $data['titre'],
                'message' => $data['message'],
                'type' => $data['type'] ?? 'info',
                'is_bulk' => true,
                'created_at' => now()->toISOString(),
            ], $data['user_id'], $unreadCount, 'user'));
        }
    }

    /**
     * Diffuser la mise à jour du compteur non lu
     */
    private function broadcastReadUpdate(int $userId, bool $allRead = false): void
    {
        $unreadCount = Notification::where('idUtilisateur', $userId)
            ->unread()
            ->count();

        event(new RealTimeNotification([
            'action' => $allRead ? 'all_marked_read' : 'marked_read',
        ], $userId, $unreadCount, 'user'));
    }
}
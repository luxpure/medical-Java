<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\notification\CreateNotificationRequest;
use App\Http\Resources\notification\NotificationResource;
use App\Services\notification\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function __construct(
        private readonly NotificationService $notificationService
    ) {}

    /**
     * Liste des notifications avec pagination
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'per_page' => 'nullable|integer|min:5|max:100',
            'type' => 'nullable|string|max:50',
            'unread_only' => 'nullable|boolean',
        ]);

        $userId = $request->user()->idUtilisateur;

        $notifications = $this->notificationService->getUserNotifications(
            $userId,
            $validated['per_page'] ?? 20,
            $validated['type'] ?? null,
            $validated['unread_only'] ?? false
        );

        return response()->json([
            'data' => NotificationResource::collection($notifications->items()),
            'pagination' => [
                'current_page' => $notifications->currentPage(),
                'last_page' => $notifications->lastPage(),
                'per_page' => $notifications->perPage(),
                'total' => $notifications->total(),
                'from' => $notifications->firstItem(),
                'to' => $notifications->lastItem(),
            ],
        ]);
    }

    /**
     * Statistiques des notifications
     */
    public function stats(Request $request): JsonResponse
    {
        $userId = $request->user()->idUtilisateur;
        $stats = $this->notificationService->getUserNotificationStats($userId);

        return response()->json([
            'data' => $stats
        ]);
    }

    /**
     * Marquer une notification comme lue
     */
    public function markAsRead(Request $request, int $id): JsonResponse
    {
        $userId = $request->user()->idUtilisateur;
        
        $marked = $this->notificationService->markAsRead($id, $userId);

        if (!$marked) {
            return response()->json([
                'message' => 'Notification non trouvée ou déjà lue'
            ], 404);
        }

        return response()->json([
            'message' => 'Notification marquée comme lue'
        ]);
    }

    /**
     * Marquer toutes les notifications comme lues
     */
    public function markAllAsRead(Request $request): JsonResponse
    {
        $userId = $request->user()->idUtilisateur;
        
        $count = $this->notificationService->markAllAsRead($userId);

        return response()->json([
            'message' => sprintf('%d notification(s) marquée(s) comme lue(s)', $count),
            'count' => $count
        ]);
    }

    /**
     * Supprimer une notification
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $userId = $request->user()->idUtilisateur;
        
        $deleted = $this->notificationService->deleteNotification($id, $userId);

        if (!$deleted) {
            return response()->json([
                'message' => 'Notification non trouvée'
            ], 404);
        }

        return response()->json([
            'message' => 'Notification supprimée'
        ]);
    }

    /**
     * Créer une notification (admin/système)
     */
    public function store(CreateNotificationRequest $request): JsonResponse
    {
        $validated = $request->validated();

        try {
            $notification = $this->notificationService->send(
                $validated['user_id'],
                $validated['titre'],
                $validated['message'],
                $validated['type'],
                $request->user()->idUtilisateur,
                $validated['data'] ?? null,
                $validated['notifiable_type'] ?? null,
                $validated['notifiable_id'] ?? null
            );

            return response()->json([
                'message' => 'Notification créée avec succès',
                'data' => new NotificationResource($notification)
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de la création de la notification',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }
}
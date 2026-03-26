<?php
namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\ContactHotelRequest;
use App\Services\ContactService\ContactService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ContactController extends Controller
{
    public function __construct(
        private readonly ContactService $contactService
    ) {}

    /**
     * Envoyer un message (route publique)
     */
    public function sendMessage(ContactHotelRequest $request): JsonResponse
    {
        try {
            $message = $this->contactService->storeMessage(
                $request->validated(),
                $request->ip(),
                $request->userAgent()
            );

            return response()->json([
                'success' => true,
                'message' => 'Votre message a été envoyé avec succès à l\'hôtel.',
                'data' => [
                    'message_id' => $message->id
                ]
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Une erreur est survenue lors de l\'envoi du message.'
            ], 500);
        }
    }

    /**
     * ✅ Lister les messages d'un hôtel avec pagination
     */
    public function getHotelMessages(Request $request): JsonResponse
    {
        try {
            // ✅ Récupérer l'hôtel de l'utilisateur connecté
            $user = Auth::user();
            
            if (!$user || !$user->hotel) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non associé à un hôtel.'
                ], 403);
            }

            $hotelId = $user->hotel->idHotel;
            
            // ✅ Validation des filtres
            $request->validate([
                'type_demande' => 'nullable|in:information,reservation,modification,annulation,reclamation,autre,all',
                'statut' => 'nullable|in:nouveau,lu,traite,archive,all',
                'date_debut' => 'nullable|date',
                'date_fin' => 'nullable|date|after_or_equal:date_debut',
                'search' => 'nullable|string|max:255',
                'per_page' => 'nullable|integer|min:1|max:100'
            ]);
            
            $filters = [
                'type_demande' => $request->input('type_demande', 'all'),
                'statut' => $request->input('statut', 'all'),
                'date_debut' => $request->input('date_debut'),
                'date_fin' => $request->input('date_fin'),
                'search' => $request->input('search'),
                'per_page' => $request->input('per_page', 15)
            ];

            $messages = $this->contactService->getHotelMessages($hotelId, $filters);

            return response()->json([
                'success' => true,
                'data' => $messages->items(),
                'pagination' => [
                    'current_page' => $messages->currentPage(),
                    'last_page' => $messages->lastPage(),
                    'per_page' => $messages->perPage(),
                    'total' => $messages->total(),
                    'from' => $messages->firstItem(),
                    'to' => $messages->lastItem(),
                    'has_more_pages' => $messages->hasMorePages()
                ]
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données de filtrage invalides.',
                'errors' => $e->errors()
            ], 422);
            
        } catch (\Exception $e) {            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des messages.'
            ], 500);
        }
    }

    /**
     * ✅ Récupérer un message spécifique
     */
    public function getMessage(int $messageId): JsonResponse
    {
        try {
            $user = Auth::user();
            
            if (!$user || !$user->hotel) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non associé à un hôtel.'
                ], 403);
            }

            $hotelId = $user->hotel->idHotel;
            $message = $this->contactService->getMessage($messageId, $hotelId);

            if (!$message) {
                return response()->json([
                    'success' => false,
                    'message' => 'Message non trouvé ou accès refusé.'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $message
            ]);

        } catch (\Exception $e) {            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération du message.'
            ], 500);
        }
    }

    /**
     * ✅ Marquer un message comme lu
     */
    public function markAsRead(int $messageId): JsonResponse
    {
        try {
            $user = Auth::user();
            
            if (!$user || !$user->hotel) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non associé à un hôtel.'
                ], 403);
            }

            $hotelId = $user->hotel->idHotel;
            $success = $this->contactService->markAsRead($messageId, $hotelId);

            if (!$success) {
                return response()->json([
                    'success' => false,
                    'message' => 'Message non trouvé, déjà lu ou accès refusé.'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'Message marqué comme lu avec succès.'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du statut.'
            ], 500);
        }
    }

    /**
     * ✅ Changer le statut d'un message
     */
    public function updateStatus(Request $request, int $messageId): JsonResponse
    {
        try {
            $user = Auth::user();
            
            if (!$user || !$user->hotel) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non associé à un hôtel.'
                ], 403);
            }

            // ✅ Validation du statut
            $validated = $request->validate([
                'statut' => 'required|in:nouveau,lu,traite,archive'
            ]);

            $hotelId = $user->hotel->idHotel;
            $success = $this->contactService->updateStatus(
                $messageId, 
                $hotelId, 
                $validated['statut']
            );

            if (!$success) {
                return response()->json([
                    'success' => false,
                    'message' => 'Message non trouvé ou accès refusé.'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'Statut mis à jour avec succès.',
                'data' => [
                    'message_id' => $messageId,
                    'nouveau_statut' => $validated['statut']
                ]
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Statut invalide.',
                'errors' => $e->errors()
            ], 422);
            
        } catch (\InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
            
        } catch (\Exception $e) {            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du statut.'
            ], 500);
        }
    }

    /**
     * ✅ Obtenir les statistiques des messages
     */
    public function getStats(): JsonResponse
    {
        try {
            $user = Auth::user();
            
            if (!$user || !$user->hotel) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non associé à un hôtel.'
                ], 403);
            }

            $hotelId = $user->hotel->idHotel;
            $stats = $this->contactService->getMessageStats($hotelId);

            return response()->json([
                'success' => true,
                'data' => $stats
            ]);

        } catch (\Exception $e) {            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques.'
            ], 500);
        }
    }

    /**
     * ✅ NOUVEAU : Marquer plusieurs messages comme lus
     */
    public function markMultipleAsRead(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();
            
            if (!$user || !$user->hotel) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non associé à un hôtel.'
                ], 403);
            }

            // ✅ Validation
            $validated = $request->validate([
                'message_ids' => 'required|array|min:1|max:100',
                'message_ids.*' => 'required|integer|exists:contact_messages,id'
            ]);

            $hotelId = $user->hotel->idHotel;
            $count = $this->contactService->markMultipleAsRead(
                $validated['message_ids'], 
                $hotelId
            );

            return response()->json([
                'success' => true,
                'message' => "{$count} message(s) marqué(s) comme lu(s).",
                'data' => [
                    'count' => $count
                ]
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides.',
                'errors' => $e->errors()
            ], 422);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour des messages.'
            ], 500);
        }
    }

    /**
     * ✅ NOUVEAU : Supprimer (archiver) un message
     */
    public function deleteMessage(int $messageId): JsonResponse
    {
        try {
            $user = Auth::user();
            
            if (!$user || !$user->hotel) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non associé à un hôtel.'
                ], 403);
            }

            $hotelId = $user->hotel->idHotel;
            $success = $this->contactService->deleteMessage($messageId, $hotelId);

            if (!$success) {
                return response()->json([
                    'success' => false,
                    'message' => 'Message non trouvé ou accès refusé.'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'Message archivé avec succès.'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression du message.'
            ], 500);
        }
    }

    /**
     * ✅ NOUVEAU : Exporter les messages en CSV
     */
    public function exportCSV(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();
            
            if (!$user || !$user->hotel) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non associé à un hôtel.'
                ], 403);
            }

            $hotelId = $user->hotel->idHotel;
            $csvData = $this->contactService->exportToCSV($hotelId);

            $filename = "messages_hotel_{$hotelId}_" . date('Y-m-d_His') . ".csv";

            return response($csvData, 200, [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => "attachment; filename=\"{$filename}\"",
                'Cache-Control' => 'no-cache, no-store, must-revalidate',
                'Pragma' => 'no-cache',
                'Expires' => '0'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'export des messages.'
            ], 500);
        }
    }

    /**
     * Répondre à un message
     */
    public function repondreMessage(Request $request, int $messageId): JsonResponse
    {
        try {
            $user = Auth::user();
            
            if (!$user || !$user->hotel) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non associé à un hôtel.'
                ], 403);
            }

            // ✅ Validation de la réponse
            $validated = $request->validate([
                'reponse' => 'required|string|min:10|max:5000'
            ]);

            $hotelId = $user->hotel->idHotel;
            
            $success = $this->contactService->repondreMessage(
                $messageId,
                $hotelId,
                $validated['reponse'],
                $user->idUtilisateur
            );

            if (!$success) {
                return response()->json([
                    'success' => false,
                    'message' => 'Message non trouvé ou accès refusé.'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'Réponse envoyée avec succès.',
                'data' => [
                    'message_id' => $messageId,
                    'repondu_at' => now()->toISOString()
                ]
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données de réponse invalides.',
                'errors' => $e->errors()
            ], 422);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'envoi de la réponse.'
            ], 500);
        }
    }
}
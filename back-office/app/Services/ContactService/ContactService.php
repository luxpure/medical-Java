<?php
namespace App\Services\ContactService;

use App\Models\ContactMessage;
use App\Events\NewContactMessage;
use App\Mail\ContactHotelMail;
use App\Mail\ReponseContactMail;
use App\Models\Hotel;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Illuminate\Pagination\LengthAwarePaginator;

class ContactService
{
    /**
     * Enregistre le message et prépare l'envoi d'email
     */
    public function storeMessage(array $data, string $ip, string $userAgent)
    {
        // 1. Ajouter les métadonnées
        $data['ip_address'] = $ip;
        $data['user_agent'] = $userAgent;
        $data['statut'] = 'nouveau';
        // 2. Création en base de données avec transaction
        DB::beginTransaction();
        try {
            $message = ContactMessage::create($data);
            
            // 3. Envoi de l'email à l'hôtel
            $this->sendEmailToHotel($message);
            
            // ✅ Invalider le cache des stats
            $this->clearStatsCache($data['hotel_id']);
            
            DB::commit();

            event(new NewContactMessage($message));

            return $message;
            
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error("Erreur storeMessage: " . $e->getMessage());
            throw $e;
        }
    }

    /**
     * ✅ Récupérer les messages d'un hôtel avec pagination et filtres
     */
    public function getHotelMessages(int $hotelId, array $filters = []): LengthAwarePaginator
    {
        $query = ContactMessage::where('hotel_id', $hotelId)
            ->select([
                'id',
                'nom',
                'email',
                'telephone',
                'type_demande',
                'sujet',
                'message',
                'statut',
                'date_arrivee',
                'date_depart',
                'nombre_personnes',
                'created_at',
                'updated_at'
            ])
            ->orderBy('created_at', 'desc');

        // ✅ Filtres
        if (!empty($filters['type_demande']) && $filters['type_demande'] !== 'all') {
            $query->where('type_demande', $filters['type_demande']);
        }

        if (!empty($filters['statut']) && $filters['statut'] !== 'all') {
            $query->where('statut', $filters['statut']);
        }

        if (!empty($filters['date_debut'])) {
            $query->whereDate('created_at', '>=', $filters['date_debut']);
        }

        if (!empty($filters['date_fin'])) {
            $query->whereDate('created_at', '<=', $filters['date_fin']);
        }

        if (!empty($filters['search'])) {
            $search = trim($filters['search']);
            $query->where(function($q) use ($search) {
                $q->where('nom', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('sujet', 'like', "%{$search}%")
                  ->orWhere('message', 'like', "%{$search}%")
                  ->orWhere('telephone', 'like', "%{$search}%");
            });
        }

        // ✅ Pagination avec limite
        $perPage = isset($filters['per_page']) && is_numeric($filters['per_page']) 
            ? min((int)$filters['per_page'], 100)
            : 15;
        
        return $query->paginate($perPage);
    }

    /**
     * ✅ Récupérer un message spécifique
     */
    public function getMessage(int $messageId, int $hotelId): ?ContactMessage
    {
        $message = ContactMessage::where('id', $messageId)
            ->where('hotel_id', $hotelId)
            ->first();

        // ✅ Marquer auto comme lu
        if ($message && $message->statut === 'nouveau') {
            $message->update(['statut' => 'lu','lu_at'=>now()]);
            $this->clearStatsCache($hotelId);
        }

        return $message;
    }

    /**
     * ✅ Marquer un message comme lu
     */
    public function markAsRead(int $messageId, int $hotelId): bool
    {
        $message = ContactMessage::where('id', $messageId)
            ->where('hotel_id', $hotelId)
            ->first();

        if ($message && $message->statut === 'nouveau') {
            $message->update(['statut' => 'lu','lu_at'=>now()]);
            $this->clearStatsCache($hotelId);
            return true;
        }

        return false;
    }

    /**
     * ✅ Changer le statut d'un message
     */
    public function updateStatus(int $messageId, int $hotelId, string $newStatus): bool
    {
        $validStatuses = ['nouveau', 'lu', 'traite', 'archive'];
        
        if (!in_array($newStatus, $validStatuses)) {
            throw new \InvalidArgumentException("Statut invalide: {$newStatus}");
        }

        $message = ContactMessage::where('id', $messageId)
            ->where('hotel_id', $hotelId)
            ->first();

        if ($message) {
            $message->update(['statut' => $newStatus]);
            $this->clearStatsCache($hotelId);
            return true;
        }

        return false;
    }

    /**
     * ✅ Obtenir les statistiques avec cache
     */
    public function getMessageStats(int $hotelId): array
    {
        return Cache::remember("hotel_{$hotelId}_message_stats", 300, function () use ($hotelId) {
            $baseQuery = ContactMessage::where('hotel_id', $hotelId);

            $stats = [
                'total' => (clone $baseQuery)->count(),
                'nouveaux' => (clone $baseQuery)->where('statut', 'nouveau')->count(),
                'lus' => (clone $baseQuery)->where('statut', 'lu')->count(),
                'traites' => (clone $baseQuery)->where('statut', 'traite')->count(),
                'archives' => (clone $baseQuery)->where('statut', 'archive')->count(),
            ];

            // Messages par type
            $parType = (clone $baseQuery)
                ->select('type_demande', DB::raw('COUNT(*) as count'))
                ->groupBy('type_demande')
                ->pluck('count', 'type_demande')
                ->toArray();

            // Messages récents (7 jours)
            $messagesRecents = (clone $baseQuery)
                ->where('created_at', '>=', now()->subDays(7))
                ->count();

            // Taux de réponse
            $tauxReponse = $stats['total'] > 0 
                ? round(($stats['traites'] / $stats['total']) * 100, 2)
                : 0;

            // Par mois (12 derniers)
            $parMois = (clone $baseQuery)
                ->where('created_at', '>=', now()->subMonths(12))
                ->select(
                    DB::raw('DATE_FORMAT(created_at, "%Y-%m") as mois'),
                    DB::raw('COUNT(*) as count')
                )
                ->groupBy('mois')
                ->orderBy('mois', 'desc')
                ->pluck('count', 'mois')
                ->toArray();

            return [
                'statistiques_generales' => $stats,
                'par_type' => $parType,
                'messages_recents_7j' => $messagesRecents,
                'taux_reponse' => $tauxReponse,
                'par_mois' => $parMois
            ];
        });
    }

    /**
     * ✅ NOUVEAU : Marquer plusieurs messages comme lus
     */
    public function markMultipleAsRead(array $messageIds, int $hotelId): int
    {
        $updated = ContactMessage::whereIn('id', $messageIds)
            ->where('hotel_id', $hotelId)
            ->where('statut', 'nouveau')
            ->update(['statut' => 'lu','lu_at'=>now()]);

        if ($updated > 0) {
            $this->clearStatsCache($hotelId);
        }

        return $updated;
    }

    /**
     * ✅ NOUVEAU : Supprimer (archiver) un message
     */
    public function deleteMessage(int $messageId, int $hotelId): bool
    {
        $message = ContactMessage::where('id', $messageId)
            ->where('hotel_id', $hotelId)
            ->first();

        if ($message) {
            $message->update(['statut' => 'archive','deleted_at'=>now()]);
            $this->clearStatsCache($hotelId);
            return true;
        }

        return false;
    }
    /**
     * ✅ NOUVEAU : Exporter en CSV
     */
    public function exportToCSV(int $hotelId, array $filters = []): string
    {
        $messages = ContactMessage::where('hotel_id', $hotelId)
            ->orderBy('created_at', 'desc')
            ->get();

        $csvData = "ID,Nom,Email,Téléphone,Type de demande,Sujet,Message,Statut,Date de création\n";

        foreach ($messages as $message) {
            $csvData .= sprintf(
                "%d,\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"\n",
                $message->id,
                $this->escapeCsv($message->nom),
                $this->escapeCsv($message->email),
                $this->escapeCsv($message->telephone ?? ''),
                $this->escapeCsv($message->type_demande),
                $this->escapeCsv($message->sujet),
                $this->escapeCsv(substr($message->message, 0, 100)),
                $this->escapeCsv($message->statut),
                $message->created_at->format('Y-m-d H:i:s')
            );
        }

        return $csvData;
    }

    /**
     * ✅ PRIVÉ : Échapper les caractères CSV
     */
    private function escapeCsv(string $value): string
    {
        return str_replace('"', '""', $value);
    }

    /**
     * ✅ PRIVÉ : Invalider le cache
     */
    private function clearStatsCache(int $hotelId): void
    {
        Cache::forget("hotel_{$hotelId}_message_stats");
    }

    /**
     * Envoi email à l'hôtel
     */
    private function sendEmailToHotel(ContactMessage $message): void
    {
        try {
            $hotel = $message->hotel;

            if ($hotel && $hotel->email) {
                Mail::to($hotel->email)->send(new ContactHotelMail($message));
            }
        } catch (\Exception $e) {
            \Log::error("Erreur envoi email contact", [
                'message_id' => $message->id,
                'hotel_id' => $message->hotel_id,
                'error' => $e->getMessage()
            ]);
        }
    }

     /**
     *  : Répondre à un message de contact
     */
    public function repondreMessage(int $messageId, int $hotelId, string $reponse, int $userId): bool
    {
        DB::beginTransaction();
        try {
            $message = ContactMessage::where('id', $messageId)
                ->where('hotel_id', $hotelId)
                ->first();

            if (!$message) {
                return false;
            }

            // Mettre à jour le message avec la réponse
            $message->update([
                'reponse' => $reponse,
                'repondu_at' => now(),
                'traite_par' => $userId,
                'statut' => 'traite' // Marquer comme traité
            ]);

            // Envoyer l'email de réponse au client
            $this->sendReponseEmail($message);

            // Invalider le cache des stats
            $this->clearStatsCache($hotelId);

            DB::commit();
            return true;

        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Erreur réponse message', [
                'message_id' => $messageId,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * ✅ NOUVEAU : Envoyer l'email de réponse au client
     */
    private function sendReponseEmail(ContactMessage $message): void
    {
        try {
            if ($message->email && $message->reponse) {
                Mail::to($message->email)->send(new ReponseContactMail($message));
            }
        } catch (\Exception $e) {
            \Log::error('Erreur envoi email réponse', [
                'message_id' => $message->id,
                'error' => $e->getMessage()
            ]);
        }
    }

  
}
<?php
namespace App\Events;

use App\Models\ContactMessage;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

/**
 * 📨 Event déclenché lors de la réception d'un nouveau message de contact
 */
class NewContactMessage implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $message;
    public $hotelId;

    /**
     * Créer une nouvelle instance de l'événement
     */
   public function __construct(ContactMessage $message)
{
    try {
        $this->message = $message->load('hotel:idHotel,nom');
        $this->hotelId = $message->hotel_id;
    } catch (\Exception $e) {
        \Log::error('❌ Erreur construction NewContactMessage', [
            'error' => $e->getMessage(),
            'message_id' => $message->id
        ]);
        throw $e;
    }
}

    /**
     * Obtenir les canaux sur lesquels l'événement doit être diffusé
     * 
     * @return \Illuminate\Broadcasting\Channel|array
     */
    public function broadcastOn()
    {
        // ✅ Canal privé unique pour chaque hôtel
        return new PrivateChannel('hotel.' . $this->hotelId . '.messages');
    }

    /**
     * Nom de l'événement lors du broadcast
     * 
     * @return string
     */
    public function broadcastAs()
    {
        return 'message.received';
    }

    /**
     * Données envoyées au frontend via WebSocket
     * 
     * @return array
     */
    public function broadcastWith()
    {
        return [
            'id' => $this->message->id,
            'nom' => $this->message->nom,
            'email' => $this->message->email,
            'telephone' => $this->message->telephone,
            'sujet' => $this->message->sujet,
            'message' => substr($this->message->message, 0, 100) . '...', // Aperçu
            'type_demande' => $this->message->type_demande,
            'statut' => $this->message->statut,
            'date_arrivee' => $this->message->date_arrivee?->format('Y-m-d'),
            'date_depart' => $this->message->date_depart?->format('Y-m-d'),
            'nombre_personnes' => $this->message->nombre_personnes,
            'created_at' => $this->message->created_at->toISOString(),
            'hotel' => [
                'id' => $this->message->hotel->idHotel,
                'nom' => $this->message->hotel->nom
            ]
        ];
    }

    /**
     * Déterminer si cet événement doit être diffusé
     * 
     * @return bool
     */
    public function broadcastWhen()
    {
        // Diffuser seulement si le message est nouveau (non lu)
        return $this->message->statut === 'nouveau';
    }
}
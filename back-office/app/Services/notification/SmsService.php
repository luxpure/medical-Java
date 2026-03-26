<?php

namespace App\Services\Notification;

use Twilio\Rest\Client as TwilioClient;
use Illuminate\Support\Facades\Log;

class SmsService
{
    private ?TwilioClient $client = null;
    private string $from;

    public function __construct()
    {
        $provider = config('services.sms.provider', 'twilio');

        if ($provider === 'twilio') {
            $sid = config('services.twilio.sid');
            $token = config('services.twilio.token');
            $this->from = config('services.twilio.from');

            if ($sid && $token && $this->from) {
                $this->client = new TwilioClient($sid, $token);
            } else {
                Log::warning('⚠️ Configuration Twilio manquante');
            }
        }
    }

    /**
     * Envoyer un SMS
     *
     * @param string $to Numéro destinataire (format international +212...)
     * @param string $message Contenu du SMS (max 160 caractères recommandé)
     * @return bool Succès ou échec
     */
    public function send(string $to, string $message): bool
    {
        if (!$this->client) {
            Log::error('❌ Client SMS non initialisé');
            return false;
        }

        // Validation du numéro
        if (!$this->isValidPhoneNumber($to)) {
            Log::error('❌ Numéro de téléphone invalide', ['telephone' => $to]);
            return false;
        }

        try {
            $result = $this->client->messages->create(
                $to, // To
                [
                    'from' => $this->from,
                    'body' => $message
                ]
            );

            Log::info('✅ SMS envoyé', [
                'to' => $to,
                'sid' => $result->sid,
                'status' => $result->status
            ]);

            return true;

        } catch (\Twilio\Exceptions\RestException $e) {
            Log::error('❌ Erreur Twilio', [
                'to' => $to,
                'error' => $e->getMessage(),
                'code' => $e->getCode()
            ]);
            return false;

        } catch (\Exception $e) {
            Log::error('❌ Erreur envoi SMS', [
                'to' => $to,
                'error' => $e->getMessage()
            ]);
            return false;
        }
    }

    /**
     * Valider un numéro de téléphone (format international)
     */
    private function isValidPhoneNumber(string $phone): bool
    {
        // Doit commencer par + et contenir 10-15 chiffres
        return preg_match('/^\+\d{10,15}$/', $phone) === 1;
    }

    /**
     * Formater un numéro marocain en format international
     * Exemple: 0612345678 → +212612345678
     */
    public static function formatMoroccanPhone(string $phone): ?string
    {
        // Nettoyer le numéro
        $phone = preg_replace('/\D/', '', $phone);

        // Si commence par 0, remplacer par +212
        if (str_starts_with($phone, '0')) {
            return '+212' . substr($phone, 1);
        }

        // Si commence par 212, ajouter +
        if (str_starts_with($phone, '212')) {
            return '+' . $phone;
        }

        // Si commence par +, retourner tel quel
        if (str_starts_with($phone, '+')) {
            return $phone;
        }

        // Sinon, invalide
        return null;
    }
}
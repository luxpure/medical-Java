<?php

namespace App\Services\Reservation;

use App\Models\Reservation;
use App\Models\Chambre;
use App\Services\Payment_Agence\StripeService;
use App\Services\Payment_Agence\PaymentVerificationService;
use App\Services\Facture\FacturePdfService;
use App\Services\notification\NotificationService;
use App\Jobs\SendReservationConfirmationEmail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Pagination\LengthAwarePaginator;
use Exception;

/**
 * Service de réservation pour les clients finaux (B2C)
 * Utilisé par le booking engine public des hôtels
 */
class ClientReservationService extends BaseReservationService
{
    public function __construct(
        private readonly StripeService $stripeService,
        private readonly PaymentVerificationService $paymentVerificationService,
        private readonly FacturePdfService $facturePdfService,
        private readonly NotificationService $notificationService
    ) {}

    /**
     * Créer une réservation client (B2C)
     * Supporte le paiement en ligne (Stripe) et le paiement à l'hôtel
     * 
     * @param array $data
     * @return array
     * @throws Exception
     */
    public function create(array $data): array
    {
        DB::beginTransaction();
        
        try {
            // 1. Vérifier la disponibilité de la chambre
            $chambre = Chambre::with(['hotel', 'typeChambre'])->findOrFail($data['chambre_id']);
            $this->validateChambreAvailability(
                $chambre,
                $data['dates']['check_in'],
                $data['dates']['check_out']
            );

            // 2. Déterminer le mode de paiement
            $paymentMethod = $data['payment']['payment_method'] ?? 'stripe';
            $isPayAtHotel = $paymentMethod === 'pay_at_hotel' || 
                           ($data['payment']['pay_at_hotel'] ?? false);

            // 3. Vérifier le paiement Stripe (uniquement pour paiement en ligne)
            $paymentIntent = null;
            if (!$isPayAtHotel) {
                $paymentIntent = $this->paymentVerificationService->verifyPayment(
                    $data['payment'],
                    [
                        'chambre_id' => $chambre->chambre_id,
                        'date_debut' => $data['dates']['check_in'],
                        'date_fin' => $data['dates']['check_out'],
                        'nombre_personnes' => $data['guests']['adults'] + $data['guests']['children'],
                    ]
                );
            }

            // 4. Créer ou récupérer le client
            $client = $this->findOrCreateClient([
                'email' => $data['client']['email'],
                'prenom' => $data['client']['prenom'],
                'nom' => $data['client']['nom'],
                'telephone' => $data['client']['telephone'],
                'pays' => $data['client']['pays'] ?? 'MA',
                'date_naissance' => $data['client']['date_naissance'] ?? null,
                'type_document' => $data['client']['type_document'] ?? 'passport',
                'CNI' => $data['client']['document_number'] ?? null,
            ]);

            // 5. Préparer les données de réservation
            $reservationData = $this->prepareReservationData(
                $chambre,
                $data['client'],
                [
                    'date_debut' => $data['dates']['check_in'],
                    'date_fin' => $data['dates']['check_out'],
                    'nombre_personnes' => $data['guests']['adults'] + $data['guests']['children'],
                    'notes' => $data['notes'] ?? null,
                ],
                [
                    'source' => self::SOURCES['SITE_WEB'],
                    'mode_paiement' => $isPayAtHotel 
                        ? self::MODES_PAIEMENT['SUR_PLACE']
                        : self::MODES_PAIEMENT['EN_LIGNE'],
                    'is_client_direct' => true,
                    'code_pays' => $data['client']['pays'] ?? 'MA',
                ]
            );

            // 6. Adapter selon le mode de paiement
            if ($isPayAtHotel) {
                $reservationData['statut'] = 'en_attente';
                $reservationData['date_confirmation'] = now();
                $reservationData['stripe_payment_intent_id'] = null;
            } else {
                $reservationData['stripe_payment_intent_id'] = $paymentIntent['id'];
                $reservationData['statut'] = 'confirmée';
                $reservationData['date_confirmation'] = now();
            }
            
            $reservation = Reservation::create($reservationData);

            // 7. Créer les services supplémentaires
            if (!empty($data['services'])) {
                $this->createReservationServices($reservation, $data['services']);
            }

            // 8. Créer la facture
            $factureData = [
                'type_facture' => 'client',
                'montant_ht' => $reservationData['montant_ht'],
                'montant_tva' => $reservationData['montant_tva'],
                'taux_tva' => $reservationData['taux_tva'],
                'montant_taxe_sejour' => $reservationData['montant_taxe_sejour'],
                'montant_total' => $reservationData['montant_ttc'],
                'currency' => 'MAD',
                'statut' => $isPayAtHotel ? 'impayée' : 'payée',
                'notes' => $isPayAtHotel 
                    ? 'Réservation directe client - Paiement à effectuer à l\'hôtel'
                    : 'Réservation directe client - Paiement Stripe',
            ];

            if (!$isPayAtHotel) {
                $factureData['stripe_payment_intent_id'] = $paymentIntent['id'];
            }

            $facture = $this->createFacture(
                $reservation,
                $reservationData['montant_ttc'],
                $isPayAtHotel ? 'provisoire' : 'finale',
                $factureData
            );

            // 9. Générer le PDF
            try {
                $facture->load([
                    'reservation.chambre.hotel',
                    'reservation.chambre.typeChambre',
                    'reservation.client',
                    'reservation.services.service',
                    'paiements'
                ]);

                $pdfPath = $this->facturePdfService->generateAndStore($facture);
                $facture->update([
                    'pdf_path' => $pdfPath,
                    'pdf_generated_at' => now()
                ]);
            } catch (Exception $pdfError) {
                Log::error('Erreur génération PDF', [
                    'facture_id' => $facture->facture_id,
                    'error' => $pdfError->getMessage()
                ]);
            }

            // 10. Enregistrer le paiement
            $paiementData = [
                'montant' => $data['payment']['amount'],
                'date_paiement' => $isPayAtHotel ? null : now(),
                'meta' => [
                    'payment_mode' => $isPayAtHotel ? 'hotel' : 'online',
                    'booking_engine' => true,
                ],
            ];

            if ($isPayAtHotel) {
                $paiementData['methode'] = 'hotel';
                $paiementData['statut'] = 'en_attente';
                $paiementData['transaction_ref'] = 'pending_' . time();
                $paiementData['meta']['payment_note'] = $data['payment']['payment_note'] ?? 
                    'Paiement à effectuer à l\'arrivée';
            } else {
                $paiementData['methode'] = 'stripe';
                $rawStatus = $data['payment']['status'] ?? 'en_attente';
                $normalizedStatus = $this->normalizePaymentStatus($rawStatus);
                $paiementData['statut'] = $normalizedStatus;
                $paiementData['transaction_ref'] = $data['payment']['payment_intent_id'];
                $paiementData['meta']['stripe_payment_intent_id'] = $data['payment']['payment_intent_id'];
                $paiementData['meta']['stripe_charge_id'] = $data['payment']['charge_id'] ?? null;
                $paiementData['meta']['currency'] = $data['payment']['currency'] ?? 'MAD';
                $paiementData['meta']['receipt_url'] = $data['payment']['receipt_url'] ?? null;
            }

            $paiement = $this->createPaiement($facture, $paiementData['montant'], $paiementData);

            // 11. Marquer la chambre comme réservée
            $chambre->update(['statut' => 'reservee']);

            DB::commit();
            // --- NOTIFICATION ICI (Après le commit pour garantir que les données existent) ---
            $this->notifyHotelOfNewBooking($chambre, $reservation, $isPayAtHotel);

            // 12. Régénérer le PDF avec toutes les données
            try {
                $pdfPath = $this->facturePdfService->regenerate($facture, 'pdf.factures_interne');
                $facture->update(['pdf_path' => $pdfPath]);
            } catch (Exception $e) {
                Log::error('Erreur régénération PDF', ['error' => $e->getMessage()]);
            }

            // 13. Envoyer l'email de confirmation
            SendReservationConfirmationEmail::dispatch($reservation, $client, $facture);

            return $this->formatSuccessResponse(
                $reservation,
                $facture,
                $client,
                $chambre,
                $isPayAtHotel
            );

        } catch (Exception $e) {
            DB::rollBack();
            
            Log::error('Erreur création réservation client', [
                'error' => $e->getMessage(),
                'chambre_id' => $data['chambre_id'] ?? null,
                'client_email' => $data['client']['email'] ?? null,
            ]);

            // Remboursement automatique si paiement Stripe
            if (isset($paymentIntent) && !$isPayAtHotel && isset($data['payment']['payment_intent_id'])) {
                try {
                    $this->stripeService->refundPayment(
                        $data['payment']['payment_intent_id'],
                        'Échec de la création de réservation'
                    );
                } catch (Exception $refundError) {
                    Log::critical('ÉCHEC DU REMBOURSEMENT AUTOMATIQUE', [
                        'payment_intent_id' => $data['payment']['payment_intent_id'],
                        'error' => $refundError->getMessage(),
                    ]);
                }
            }

            throw new Exception("Erreur lors de la création de la réservation: " . $e->getMessage());
        }
    }
    /**
     * Notifie l'hôtel via le NotificationService
     */
    private function notifyHotelOfNewBooking(Chambre $chambre, Reservation $reservation, bool $isPayAtHotel): void
    {
        $hotelUserId = $chambre->hotel->idUtilisateur ?? null;
        if (!$hotelUserId) return;

        $typePaiement = $isPayAtHotel ? "Paiement à l'hôtel" : "Payé en ligne (Stripe)";
        $titre = "Nouvelle réservation Web : " . $reservation->reference;
        $message = "Un client a réservé la chambre {$chambre->numero_chambre} du {$reservation->date_debut} au {$reservation->date_fin}. ($typePaiement)";

        // Utilisation du NotificationService pour le temps réel (Pusher/Reverb) + Base de données
        $this->notificationService->send(
            $hotelUserId,
            $titre,
            $message,
            $isPayAtHotel ? 'warning' : 'success', // Orange si paiement en attente, Vert si payé
            null,
            [
                'reservation_id' => $reservation->reservation_id,
                'source' => 'booking_engine',
                'amount' => $reservation->montant_ttc
            ]
        );
    }

    /**
     * Formater la réponse de succès
     */
    private function formatSuccessResponse(
        Reservation $reservation,
        $facture,
        $client,
        Chambre $chambre,
        bool $isPayAtHotel
    ): array {
        return [
            'success' => true,
            'reservation_id' => $reservation->reservation_id,
            'facture_id' => $facture->facture_id,
            'reference' => $reservation->reference,
            'numero_facture' => $facture->numero_facture,
            'pdf_path' => $facture->pdf_path,
            'pdf_url' => $facture->pdf_path ? asset('storage/' . $facture->pdf_path) : null,
            'client' => [
                'nom' => $client->nom,
                'prenom' => $client->prenom,
                'email' => $client->email,
            ],
            'montant_total' => $reservation->montant_ttc,
            'date_confirmation' => $reservation->date_confirmation,
            'payment_method' => $isPayAtHotel ? 'pay_at_hotel' : 'stripe',
            'payment_status' => $isPayAtHotel ? 'pending' : 'paid',
            'pay_at_hotel' => $isPayAtHotel,
            'hotel' => [
                'nom' => $chambre->hotel->nom,
                'adresse' => $chambre->hotel->adresse,
            ],
            'chambre' => [
                'numero' => $chambre->numero_chambre,
                'type' => $chambre->typeChambre->nom ?? 'Standard',
            ],
        ];
    }

    /**
     * Normaliser le statut de paiement
     * Convertit les différents formats de statuts en statuts BD valides
     */
    private function normalizePaymentStatus(string $status): string
    {
        return match(strtolower(trim($status))) {
            'succeeded', 'réussi', 'success', 'paid', 'validé' => 'réussi',
            'pending', 'en_attente', 'processing', 'en attente' => 'en_attente',
            'failed', 'échoué', 'canceled', 'cancelled', 'echec' => 'échoué',
            'refunded', 'remboursé', 'rembourse' => 'remboursé',
            default => 'en_attente',
        };
    }

    /**
     * Lister les réservations (non utilisé pour clients publics)
     */
    public function list(int $entityId, int $perPage = 15, array $filters = []): LengthAwarePaginator
    {
        throw new Exception("La liste des réservations n'est pas disponible pour les clients publics");
    }

    /**
     * Vérifier la disponibilité d'une chambre
     */
    protected function validateChambreAvailability(Chambre $chambre, string $dateDebut, string $dateFin): void
    {
        $hasConflict = Reservation::where('chambre_id', $chambre->chambre_id)
            ->whereIn('statut', ['confirmée', 'en_attente', 'check-in'])
            ->where(function($q) use ($dateDebut, $dateFin) {
                $q->whereBetween('date_debut', [$dateDebut, $dateFin])
                ->orWhereBetween('date_fin', [$dateDebut, $dateFin])
                ->orWhere(function($q2) use ($dateDebut, $dateFin) {
                    $q2->where('date_debut', '<=', $dateDebut)
                        ->where('date_fin', '>=', $dateFin);
                });
            })
            ->exists();

        if ($hasConflict) {
            throw new Exception("Cette chambre est déjà réservée pour ces dates");
        }
    }

    /**
     * Récupérer les chambres disponibles
     */
    public function getAvailableChambres(int $hotelId, array $filters = [])
    {
        $dateDebut = $filters['date_debut'] ?? now()->addDay()->format('Y-m-d');
        $dateFin = $filters['date_fin'] ?? now()->addDays(2)->format('Y-m-d');

        return Chambre::where('idHotel', $hotelId)
            ->where('statut', 'disponible')
            ->whereDoesntHave('reservations', function($q) use ($dateDebut, $dateFin) {
                $q->whereIn('statut', ['confirmée', 'en_attente', 'check-in'])
                  ->where(function($q2) use ($dateDebut, $dateFin) {
                      $q2->whereBetween('date_debut', [$dateDebut, $dateFin])
                         ->orWhereBetween('date_fin', [$dateDebut, $dateFin])
                         ->orWhere(function($q3) use ($dateDebut, $dateFin) {
                             $q3->where('date_debut', '<=', $dateDebut)
                                ->where('date_fin', '>=', $dateFin);
                         });
                  });
            })
            ->with(['typeChambre', 'hotel'])
            ->get();
    }

    /**
     * Enregistrer un paiement (non utilisé pour booking engine)
     */
    public function enregistrerPaiement(int $reservationId, float $montant, array $options = []): Reservation
    {
        throw new Exception("L'enregistrement de paiement manuel n'est pas disponible pour les réservations clients");
    }

    /**
     * Gérer la confirmation
     */
    protected function handleConfirmation(Reservation $reservation): void
    {
        $reservation->update(['date_confirmation' => now()]);
        $reservation->chambre?->update(['statut' => 'reservee']);
    }

    /**
     * Gérer le check-in
     */
    protected function handleCheckIn(Reservation $reservation): void
    {
        $reservation->chambre?->update(['statut' => 'occupee']);
        $reservation->update(['date_checkin' => now()]);
    }

    /**
     * Gérer le check-out
     */
    protected function handleCheckOut(Reservation $reservation): void
    {
        $reservation->chambre?->update(['statut' => 'nettoyage']);
    }
}
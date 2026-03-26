<?php

namespace App\Services\Reservation;

use App\Models\Reservation;
use App\Models\Chambre;
use App\Models\HistoriqueTarification;
use App\Services\Payment_Agence\StripeService;
use App\Services\Payment_Agence\PaymentVerificationService;
use App\Services\Reservation\Helpers\PricingCalculatorService;
use App\Services\Facture\FacturePdfService;
use App\Jobs\SendReservationConfirmationEmail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Pagination\LengthAwarePaginator;
use Exception;

/**
 * Service de réservation pour les agences
 * Gère les réservations avec commissions, paiements Stripe et génération de PDF
 */
class AgenceReservationService extends BaseReservationService
{
    public function __construct(
        private readonly StripeService $stripeService,
        private readonly PaymentVerificationService $paymentVerificationService,
        private readonly PricingCalculatorService $pricingService,
        private readonly FacturePdfService $facturePdfService
    ) {}

    /**
     * Créer une réservation (implémentation de l'interface)
     * ✅ RETOURNE UN ARRAY AVEC TOUTES LES MÉTADONNÉES (pas un objet Reservation)
     * 
     * @param array $data
     * @return array
     */
    public function create(array $data): Reservation|array 
    {
        return $this->createReservation($data);
    }

    /**
     * Lister les réservations d'une agence
     * 
     * @param int $agenceId
     * @param int $perPage
     * @param array $filters
     * @return LengthAwarePaginator
     */
    public function list(int $agenceId, int $perPage = 15, array $filters = []): LengthAwarePaginator
    {
        $query = Reservation::where('idAgence', $agenceId)
            ->with($this->getReservationRelations());

        $this->applyFilters($query, $filters);

        return $query
            ->orderByDesc('created_at')
            ->paginate($perPage);
    }

    /**
     * Créer une réservation complète avec paiement Stripe
     * ✅ CORRECTION: Retourne toutes les métadonnées nécessaires
     * 
     * @param array $data
     * @return array
     */
    public function createReservation(array $data): array
    {
        DB::beginTransaction();
        
        try {
            // 1️⃣ Vérifier le paiement Stripe
            $reservationData = $data['reservation'];
            $reservationData['services'] = $data['services'] ?? [];
            $paymentIntent = $this->paymentVerificationService->verifyPayment(
                $data['payment'],
                $reservationData
            );

            // 2️⃣ Créer ou récupérer le client
            $client = $this->findOrCreateClient($data['client']);

            // 3️⃣ Créer la réservation
            $chambre = Chambre::findOrFail($data['reservation']['chambre_id']);
            
            $reservationData = $this->prepareReservationData(
                $chambre,
                $data['client'],
                $data['reservation'],
                [
                    'idAgence' => $data['reservation']['idAgence'],
                    'source' => self::SOURCES['AGENCE'],
                    'mode_paiement' => self::MODES_PAIEMENT['AGENCE'],
                    'is_agence' => true,
                    'taux_commission_plateforme' => $data['reservation']['taux_commission_plateforme'] ?? 0.05,
                    'taux_commission_agence' => $data['reservation']['taux_commission_agence'] ?? 0.10,
                ]
            );

            $reservationData['stripe_payment_intent_id'] = $paymentIntent['id'];
            $reservation = Reservation::create($reservationData);

            // 4️⃣ Créer les services
            if (!empty($data['services'])) {
                $this->createReservationServices($reservation, $data['services']);
            }

            // 5️⃣ Créer la facture
            $facture = $this->createFacture(
                $reservation,
                $data['facture']['montant_total'], // ✅ Utilisez les données frontend
                $data['facture']['nature'] ?? 'finale', 
                [
                    'idAgence' => $data['facture']['idAgence'],
                    'type_facture' => $data['facture']['type_facture'],
                    'stripe_payment_intent_id' => $paymentIntent['id'],
                    
                    // ✅ AJOUTEZ TOUS CES CHAMPS
                    'montant_ht' => $data['facture']['montant_ht'],
                    'montant_tva' => $data['facture']['montant_tva'],
                    'taux_tva' => $data['facture']['taux_tva'],
                    'montant_taxe_sejour' => $data['facture']['montant_taxe_sejour'],
                    'montant_frais_service' => $data['facture']['montant_frais_service'],
                    'montant_commission' => $data['facture']['montant_commission'],
                    'montant_commission_agence' => $data['facture']['montant_commission_agence'],
                    'taux_commission_plateforme' => $data['facture']['taux_commission_plateforme'],
                    'taux_commission_agence' => $data['facture']['taux_commission_agence'],
                    'montant_reversé' => $data['facture']['montant_reversé'],
                    'detail_tarification' => $data['facture']['detail_tarification'],
                    'notes' => $data['facture']['notes'] ?? 'Réservation confirmée - Paiement par agence',
                    'statut' => $data['facture']['statut'] ?? 'payée', // ✅ Payée directement
                    'currency' => $data['facture']['currency'] ?? 'MAD',
                ]
            );

            // 6️⃣ Générer le PDF de la facture
            $pdfPath = null;
            try {
                $pdfPath = $this->facturePdfService->generateAndStore($facture);
                $facture->update(['pdf_path' => $pdfPath,
                                  'pdf_generated_at'=>now()
                ]);
            } catch (Exception $pdfError) {
                Log::error('Erreur génération PDF (non bloquante)', [
                    'facture_id' => $facture->facture_id,
                    'error' => $pdfError->getMessage(),
                ]);
            }

            // 7️⃣ Créer le paiement
            $paiement = $this->createPaiement($facture, $data['payment']['amount'], [
                'methode' => 'stripe',
                'statut' => $this->mapPaymentStatus($data['payment']['status']),
                'transaction_ref' => $data['payment']['payment_intent_id'],
                'date_paiement' => $data['payment']['payment_date'] ?? now(),
                'meta' => [
                    'stripe_payment_intent_id' => $data['payment']['payment_intent_id'],
                    'stripe_transaction_id' => $data['payment']['transaction_id'] ?? null,
                    'currency' => $data['payment']['currency'] ?? 'MAD',
                    'stripe_metadata' => $data['payment']['stripe_metadata'] ?? [],
                    'receipt_url' => $data['payment']['stripe_metadata']['receipt_url'] ?? null,
                ],
            ]);

            // 8️⃣ Créer l'historique de tarification
            if (!empty($data['historique'])) {
                $this->createHistorique(
                    $data['historique'],
                    $reservation->reservation_id,
                    $facture->facture_id
                );
            }

            // 9️⃣ Marquer la chambre comme réservée
            $chambre->update(['statut' => 'reservee']);

            // 🔟 Confirmer la réservation
            $reservation->update([
                'statut' => 'confirmée',
                'date_confirmation' => now(),
            ]);

            DB::commit();

            // 1️⃣1️⃣ Régénérer le PDF avec toutes les données
            try {
                $pdfPath = $this->facturePdfService->regenerate($facture);
                $facture->update(['pdf_path' => $pdfPath]);
            } catch (Exception $pdfError) {
                Log::error('Erreur régénération PDF', [
                    'facture_id' => $facture->facture_id,
                    'error' => $pdfError->getMessage(),
                ]);
            }

            // 1️⃣2️⃣ Envoyer l'email de confirmation
            SendReservationConfirmationEmail::dispatch($reservation, $client, $facture);

            // ✅ CORRECTION: RETOURNER TOUTES LES MÉTADONNÉES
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
                'paiement' => [
                    'montant' => $paiement->montant,
                    'methode' => $paiement->methode,
                    'statut' => $paiement->statut,
                    'transaction_ref' => $paiement->transaction_ref,
                ],
            ];

        } catch (Exception $e) {
            DB::rollBack();
            
            // Rembourser le paiement en cas d'erreur
            if (isset($data['payment']['payment_intent_id'])) {
                try {
                    $this->stripeService->refundPayment(
                        $data['payment']['payment_intent_id'],
                        'Transaction database failed'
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
     * Enregistrer un paiement
     * 
     * @param int $reservationId
     * @param float $montant
     * @param array $options
     * @return Reservation
     */
    public function enregistrerPaiement(int $reservationId, float $montant, array $options = []): Reservation
    {
        return DB::transaction(function () use ($reservationId, $montant, $options) {
            $reservation = Reservation::with($this->getReservationRelations())
                ->findOrFail($reservationId);

            $facture = $this->getActiveFacture($reservation);

            if (!$facture) {
                throw new \Exception('Aucune facture active trouvée');
            }

            $this->createPaiement($facture, $montant, [
                'methode' => $options['methode'] ?? 'stripe',
                'transaction_ref' => $options['transaction_ref'] ?? $this->generateTransactionRef(),
            ]);

            return $reservation->fresh($this->getReservationRelations());
        });
    }

    /**
     * Récupérer les chambres disponibles pour une agence
     * 
     * @param int $agenceId
     * @param array $filters
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getAvailableChambres(int $agenceId, array $filters = [])
    {
        // Pour les agences, on retourne toutes les chambres disponibles
        // (pas de filtrage par hôtel spécifique)
        return Chambre::select('chambre_id', 'numero_chambre', 'prix_nuitee', 'type_chambre_id', 'idHotel')
            ->where('statut', 'disponible')
            ->whereDoesntHave('reservations', function($q) {
                $q->whereNotIn('statut', [self::STATUTS['ANNULEE'], self::STATUTS['CHECK_OUT']])
                  ->where('date_fin', '>=', now());
            })
            ->with(['typeChambre:id,nom,capacite_max', 'hotel:idHotel,nom'])
            ->get();
    }

    /**
     * Créer l'historique de tarification
     * 
     * @param array $historiqueData
     * @param int $reservationId
     * @param int $factureId
     * @return void
     */
    protected function createHistorique(array $historiqueData, int $reservationId, int $factureId): void
    {
        foreach ($historiqueData as $entry) {
            HistoriqueTarification::create([
                'reservation_id' => $reservationId,
                'facture_id' => $factureId,
                'action' => $entry['action'],
                'montant_avant' => $entry['montant_avant'],
                'montant_apres' => $entry['montant_apres'],
                'parametres_appliques' => $entry['parametres_appliques'],
                'effectue_par' => $entry['effectue_par'],
            ]);
        }
    }

    /**
     * Gérer la confirmation (agence)
     * 
     * @param Reservation $reservation
     * @return void
     */
    protected function handleConfirmation(Reservation $reservation): void
    {
        $reservation->update(['date_confirmation' => now()]);
        $reservation->chambre?->update(['statut' => 'reservee']);

    }

    /**
     * Gérer le check-in (agence)
     * 
     * @param Reservation $reservation
     * @return void
     */
    protected function handleCheckIn(Reservation $reservation): void
    {
        $reservation->chambre?->update(['statut' => 'occupee']);
        $reservation->update(['date_checkin' => now()]);
    }

    /**
     * Gérer le check-out (agence)
     * 
     * @param Reservation $reservation
     * @return void
     */
    protected function handleCheckOut(Reservation $reservation): void
    {
        $chambre = $reservation->chambre;

        if ($chambre) {
            $chambre->update(['statut' => 'nettoyage']);
        }

        // Mettre à jour la facture en finale (déjà finale normalement)
        $facture = $this->getActiveFacture($reservation);

        if ($facture) {
            // Régénérer le PDF
            try {
                $pdfPath = $this->facturePdfService->regenerate($facture);
                $facture->update(['pdf_path' => $pdfPath]);
            } catch (Exception $e) {
                Log::error('Erreur régénération PDF checkout', [
                    'error' => $e->getMessage(),
                ]);
            }
        }
    }
}
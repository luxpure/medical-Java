<?php

namespace App\Services\Hotel;

use App\Models\Facture;
use App\Models\Paiement;
use App\Models\ReservationService;
use App\Services\Facture\FacturePdfService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ServicePaymentService
{
    public function __construct(
        protected FacturePdfService $pdfService
    ) {}

    /**
     * Paiement direct d'un service → Crée Paiement + Facture
     */
    public function payerService(ReservationService $reservationService, array $data): array
    {
        return DB::transaction(function () use ($reservationService, $data) {

            // 1. Créer ou récupérer la facture du service
            $facture = $this->creerFactureService($reservationService);

            // 2. Créer le paiement
            $paiement = Paiement::create([
                'facture_id'      => $facture->facture_id,
                'montant'         => $data['montant'],
                'methode'         => $data['methode'],
                'statut'          => 'réussi',
                'transaction_ref' => $data['transaction_ref'] ?? null,
                'date_paiement'   => now(),
                'meta'            => [
                    'service_id'             => $reservationService->service_id,
                    'service_name'           => $reservationService->service->name ?? null,
                    'reservation_service_id' => $reservationService->id,
                ],
            ]);

            // 3. Mettre à jour statut paiement facture
            $facture->updateStatut();

            // 4. Mettre à jour ReservationService
            $reservationService->updatePayment(
                $data['montant'],
                $facture->estPayee() ? 'paid' : 'partial'
            );

            // 5. Générer le PDF
            try {
                $this->pdfService->generateAndStore($facture, 'pdf.facture-service');
            } catch (\Exception $e) {
                Log::warning('PDF non généré pour facture service', [
                    'facture_id' => $facture->facture_id,
                    'error'      => $e->getMessage(),
                ]);
            }

            return [
                'paiement' => $paiement->load('facture'),
                'facture'  => $facture->fresh(['paiements']),
                'reservation_service' => $reservationService->fresh(),
            ];
        });
    }

    /**
     * Facturer à la chambre → Met à jour la facture chambre existante
     */
    public function factureALaChambre(ReservationService $reservationService): array
    {
        return DB::transaction(function () use ($reservationService) {

            if ($reservationService->client_type !== 'guest' || !$reservationService->reservation_id) {
                throw new \Exception("Seuls les clients résidents peuvent être facturés à la chambre");
            }

            $factureExistante = Facture::where('reservation_id', $reservationService->reservation_id)
                ->where('type_facture', 'hotel')
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$factureExistante) {
                throw new \Exception("Aucune facture de chambre trouvée pour cette réservation");
            }

            // ✅ Récupérer detail_tarification
            $detail = $factureExistante->detail_tarification ?? [];
            
            if (!isset($detail['services_extras'])) {
                $detail['services_extras'] = [];
            }

            // ✅ Ajouter le service
            $detail['services_extras'][] = [
                'reservation_service_id' => $reservationService->id,
                'service_id'             => $reservationService->service_id,
                'service_name'           => $reservationService->service->name ?? 'Service',
                'service_date'           => $reservationService->service_date?->format('Y-m-d'),
                'service_time'           => $reservationService->service_time?->format('H:i'),
                'quantity'               => $reservationService->quantity,
                'unit_price'             => (float) $reservationService->unit_price,
                'discount_amount'        => (float) ($reservationService->discount_amount ?? 0),
                'total_price'            => (float) $reservationService->final_price,
                'added_at'               => now()->toDateTimeString(),
            ];

            $prixService = (float) $reservationService->final_price;
            
            // ✅ IMPORTANT : Mettre à jour SEULEMENT montant_total
            // montant_ht et montant_tva restent INCHANGÉS (hébergement uniquement)
            $factureExistante->montant_total += $prixService;
            $factureExistante->detail_tarification = $detail;
            $factureExistante->save();

            Log::info('Facture mise à jour', [
                'facture_id' => $factureExistante->facture_id,
                'montant_total' => $factureExistante->montant_total,
                'montant_ht' => $factureExistante->montant_ht,  // ✅ Reste 750
                'services_count' => count($detail['services_extras']),
            ]);

            $factureExistante->updateStatut();

            $reservationService->update([
                'payment_status' => 'charged_to_room',
                'paid_amount'    => $reservationService->final_price,
            ]);

            try {
                $this->pdfService->regenerate($factureExistante);
            } catch (\Exception $e) {
                Log::warning('PDF non régénéré', ['error' => $e->getMessage()]);
            }

            return [
                'facture'             => $factureExistante->fresh(['paiements']),
                'reservation_service' => $reservationService->fresh(),
            ];
        });
    }

    /**
     * Créer une facture pour un service
     */
    protected function creerFactureService(ReservationService $reservationService): Facture
    {
        // Vérifier si une facture service existe déjà
        $factureExistante = Facture::where('reservation_id', $reservationService->reservation_id)
            ->where('type_facture', 'service')
            ->whereJsonContains('detail_tarification->reservation_service_id', $reservationService->id)
            ->first();

        if ($factureExistante) {
            return $factureExistante;
        }

        // Calculer les montants
        $montantTotal = $reservationService->final_price;
        $tauxTVA      = 20.00;
        $montantHT    = $montantTotal / (1 + ($tauxTVA / 100));
        $montantTVA   = $montantTotal - $montantHT;
$hotelId = $reservationService->service->hotel_id ?? null;
        return Facture::create([
            'reservation_id'   => $reservationService->reservation_id,
            'nature'           => 'finale',
            'type_facture'     => 'service',
            'statut'           => 'impayée',
            'montant_total'    => $montantTotal,
            'montant_ht'       => round($montantHT, 2),
            'montant_tva'      => round($montantTVA, 2),
            'taux_tva'         => $tauxTVA,
            'currency'         => 'MAD',
            'date_facture'     => now(),
            'detail_tarification' => [
                'hotel_id'               => $hotelId,
                'reservation_service_id' => $reservationService->id,
                'service_id'             => $reservationService->service_id,
                'service_name'           => $reservationService->service->name ?? 'Service',
                'service_date'           => $reservationService->service_date?->format('Y-m-d'),
                'service_time'           => $reservationService->service_time,
                'quantity'               => $reservationService->quantity,
                'unit_price'             => $reservationService->unit_price,
                'discount_amount'        => $reservationService->discount_amount,
                'tax_amount'             => $reservationService->tax_amount,
                'final_price'            => $reservationService->final_price,
                'client_name' => $reservationService->client_name,
                'client_email' => $reservationService->client_email,
                'client_phone' => $reservationService->client_phone,
            ],
        ]);
    }
}
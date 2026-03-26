<?php

namespace Tests\Unit\Services\Reservation;

use Tests\TestCase;
use App\Models\Reservation;
use App\Models\Chambre;
use App\Models\Client;
use App\Models\Facture;
use App\Services\Reservation\HotelReservationService;
use App\Services\Reservation\AgenceReservationService;
use App\Services\Reservation\Helpers\ReservationCalculator;
use App\Services\Reservation\Helpers\ReservationValidator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

class ReservationServiceTest extends TestCase
{
    use RefreshDatabase;

    protected $hotelService;
    protected $agenceService;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->hotelService = app(HotelReservationService::class);
        $this->agenceService = app(AgenceReservationService::class);
    }

    /** @test */
    public function it_can_create_internal_hotel_reservation()
    {
        // Arrange
        $chambre = Chambre::factory()->create(['statut' => 'disponible']);
        
        $data = [
            'client' => [
                'email' => 'test@hotel.com',
                'prenom' => 'John',
                'nom' => 'Doe',
                'telephone' => '0612345678',
                'date_naissance' => '1990-01-01',
                'CNI' => 'TEST123',
            ],
            'reservation' => [
                'date_debut' => now()->addDays(7)->format('Y-m-d'),
                'date_fin' => now()->addDays(10)->format('Y-m-d'),
                'nombre_personnes' => 2,
            ],
            'chambre_id' => $chambre->chambre_id,
            'source' => 'interne',
        ];

        // Act
        $reservation = $this->hotelService->create($data);

        // Assert
        $this->assertInstanceOf(Reservation::class, $reservation);
        $this->assertEquals('en_attente', $reservation->statut);
        $this->assertEquals('interne', $reservation->source_reservation);
        $this->assertDatabaseHas('reservations', [
            'reservation_id' => $reservation->reservation_id,
            'chambre_id' => $chambre->chambre_id,
        ]);
    }

    /** @test */
    public function it_can_create_website_hotel_reservation()
    {
        // Arrange
        $chambre = Chambre::factory()->create(['statut' => 'disponible']);
        
        $data = [
            'client' => [
                'email' => 'client@web.com',
                'prenom' => 'Jane',
                'nom' => 'Smith',
                'telephone' => '0698765432',
                'date_naissance' => '1985-05-15',
                'CNI' => 'WEB456',
            ],
            'reservation' => [
                'date_debut' => now()->addDays(14)->format('Y-m-d'),
                'date_fin' => now()->addDays(17)->format('Y-m-d'),
                'nombre_personnes' => 3,
            ],
            'chambre_id' => $chambre->chambre_id,
            'source' => 'site_web',
            'payment' => [
                'montant' => 900.00,
                'transaction_ref' => 'WEB-TEST-123',
            ],
        ];

        // Act
        $reservation = $this->hotelService->create($data);

        // Assert
        $this->assertEquals('site_web', $reservation->source_reservation);
        $this->assertEquals('en_ligne', $reservation->mode_paiement);
    }

    /** @test */
    public function it_can_list_hotel_reservations_with_filters()
    {
        // Arrange
        $hotel = Hotel::factory()->create();
        $chambre = Chambre::factory()->create(['idHotel' => $hotel->idHotel]);
        
        Reservation::factory()->count(5)->create([
            'chambre_id' => $chambre->chambre_id,
            'statut' => 'confirmée',
        ]);

        Reservation::factory()->count(3)->create([
            'chambre_id' => $chambre->chambre_id,
            'statut' => 'en_attente',
        ]);

        // Act
        $allReservations = $this->hotelService->list($hotel->idHotel);
        $confirmedReservations = $this->hotelService->list($hotel->idHotel, 15, [
            'status' => 'confirmée'
        ]);

        // Assert
        $this->assertEquals(8, $allReservations->total());
        $this->assertEquals(5, $confirmedReservations->total());
    }

    /** @test */
    public function it_can_update_reservation_status()
    {
        // Arrange
        $reservation = Reservation::factory()->create([
            'statut' => 'en_attente',
        ]);

        // Act
        $updatedReservation = $this->hotelService->updateStatus(
            $reservation->reservation_id,
            'confirmée'
        );

        // Assert
        $this->assertEquals('confirmée', $updatedReservation->statut);
        $this->assertNotNull($updatedReservation->date_confirmation);
    }

    /** @test */
    public function it_prevents_invalid_status_transitions()
    {
        // Arrange
        $reservation = Reservation::factory()->create([
            'statut' => 'check-out',
        ]);

        // Assert
        $this->expectException(\Exception::class);

        // Act
        $this->hotelService->updateStatus(
            $reservation->reservation_id,
            'en_attente'
        );
    }

    /** @test */
    public function it_can_register_payment()
    {
        // Arrange
        $reservation = Reservation::factory()->create();
        $facture = Facture::factory()->create([
            'reservation_id' => $reservation->reservation_id,
            'montant_total' => 1000.00,
        ]);

        // Act
        $updatedReservation = $this->hotelService->enregistrerPaiement(
            $reservation->reservation_id,
            500.00,
            ['methode' => 'espèces']
        );

        // Assert
        $this->assertDatabaseHas('paiements', [
            'facture_id' => $facture->facture_id,
            'montant' => 500.00,
            'methode' => 'espèces',
        ]);
    }

    /** @test */
    public function it_can_cancel_reservation()
    {
        // Arrange
        $reservation = Reservation::factory()->create([
            'statut' => 'confirmée',
            'date_debut' => now()->addDays(30)->format('Y-m-d'),
        ]);

        // Act
        $cancelledReservation = $this->hotelService->cancel(
            $reservation->reservation_id,
            'Changement de plan'
        );

        // Assert
        $this->assertEquals('annulée', $cancelledReservation->statut);
        $this->assertStringContainsString('Changement de plan', $cancelledReservation->notes);
    }

    /** @test */
    public function it_cannot_cancel_reservation_within_24_hours()
    {
        // Arrange
        $reservation = Reservation::factory()->create([
            'statut' => 'confirmée',
            'date_debut' => now()->addHours(12)->format('Y-m-d H:i:s'),
        ]);

        // Assert
        $this->expectException(\Exception::class);

        // Act
        $this->hotelService->cancel($reservation->reservation_id);
    }

    /** @test */
    public function calculator_computes_correct_totals()
    {
        // Arrange
        $chambre = Chambre::factory()->create(['prix_nuitee' => 200.00]);
        $dateDebut = '2025-01-10';
        $dateFin = '2025-01-15';

        // Act
        $result = ReservationCalculator::calculateReservationTotal(
            $chambre,
            $dateDebut,
            $dateFin,
            ['taux_tva' => 0.10]
        );

        // Assert
        $this->assertEquals(5, $result['nombre_nuits']);
        $this->assertEquals(1000.00, $result['montant_ht']); // 200 * 5
        $this->assertEquals(100.00, $result['montant_tva']); // 1000 * 0.10
        $this->assertEquals(1100.00, $result['montant_ttc']); // 1000 + 100
    }

    /** @test */
    public function calculator_computes_commissions_for_agency()
    {
        // Arrange
        $chambre = Chambre::factory()->create(['prix_nuitee' => 200.00]);
        $dateDebut = '2025-02-01';
        $dateFin = '2025-02-06';

        // Act
        $result = ReservationCalculator::calculateReservationTotal(
            $chambre,
            $dateDebut,
            $dateFin,
            [
                'is_agence' => true,
                'taux_commission_plateforme' => 0.05,
                'taux_commission_agence' => 0.10,
            ]
        );

        // Assert
        $this->assertEquals(55.00, $result['montant_commission_plateforme']); // 1100 * 0.05
        $this->assertEquals(110.00, $result['montant_commission_agence']); // 1100 * 0.10
        $this->assertEquals(935.00, $result['montant_reversement_hotel']); // 1100 - 55 - 110
    }

    /** @test */
    public function validator_checks_chamber_availability()
    {
        // Arrange
        $chambre = Chambre::factory()->create(['statut' => 'disponible']);
        
        Reservation::factory()->create([
            'chambre_id' => $chambre->chambre_id,
            'statut' => 'confirmée',
            'date_debut' => '2025-03-10',
            'date_fin' => '2025-03-15',
        ]);

        // Act
        $isAvailable = ReservationValidator::checkChambreAvailability(
            $chambre->chambre_id,
            '2025-03-12', // Conflit
            '2025-03-14'
        );

        $isAvailable2 = ReservationValidator::checkChambreAvailability(
            $chambre->chambre_id,
            '2025-03-16', // Pas de conflit
            '2025-03-20'
        );

        // Assert
        $this->assertFalse($isAvailable);
        $this->assertTrue($isAvailable2);
    }

    /** @test */
    public function validator_validates_dates()
    {
        // Act
        $validDates = ReservationValidator::validateDates(
            now()->addDays(5)->format('Y-m-d'),
            now()->addDays(10)->format('Y-m-d')
        );

        $invalidDates = ReservationValidator::validateDates(
            now()->subDays(1)->format('Y-m-d'),
            now()->addDays(5)->format('Y-m-d')
        );

        // Assert
        $this->assertTrue($validDates);
        $this->assertFalse($invalidDates);
    }

    /** @test */
    public function it_creates_client_automatically()
    {
        // Arrange
        $data = [
            'email' => 'newclient@test.com',
            'prenom' => 'New',
            'nom' => 'Client',
            'telephone' => '0655443322',
            'date_naissance' => '1995-10-20',
            'CNI' => 'NEW789',
        ];

        // Act
        $client = $this->hotelService->create([
            'client' => $data,
            'reservation' => [
                'date_debut' => now()->addDays(5)->format('Y-m-d'),
                'date_fin' => now()->addDays(8)->format('Y-m-d'),
                'nombre_personnes' => 1,
            ],
            'chambre_id' => Chambre::factory()->create()->chambre_id,
        ])->client;

        // Assert
        $this->assertDatabaseHas('clients', [
            'email' => 'newclient@test.com',
            'prenom' => 'New',
            'nom' => 'CLIENT',
        ]);
        $this->assertEquals(1, $client->total_reservations);
    }

    /** @test */
    public function it_updates_existing_client()
    {
        // Arrange
        $existingClient = Client::factory()->create([
            'email' => 'existing@test.com',
            'total_reservations' => 5,
        ]);

        // Act
        $reservation = $this->hotelService->create([
            'client' => [
                'email' => 'existing@test.com',
                'prenom' => 'Updated',
                'nom' => 'Name',
                'telephone' => '0611223344',
                'date_naissance' => '1990-01-01',
                'CNI' => 'UPD123',
            ],
            'reservation' => [
                'date_debut' => now()->addDays(10)->format('Y-m-d'),
                'date_fin' => now()->addDays(13)->format('Y-m-d'),
                'nombre_personnes' => 2,
            ],
            'chambre_id' => Chambre::factory()->create()->chambre_id,
        ]);

        // Assert
        $this->assertEquals(6, $reservation->client->total_reservations);
        $this->assertEquals('Updated', $reservation->client->prenom);
    }

    /** @test */
    public function it_creates_provisional_invoice_on_reservation()
    {
        // Arrange
        $chambre = Chambre::factory()->create(['prix_nuitee' => 150.00]);

        // Act
        $reservation = $this->hotelService->create([
            'client' => [
                'email' => 'invoice@test.com',
                'prenom' => 'Invoice',
                'nom' => 'Test',
                'telephone' => '0699887766',
                'date_naissance' => '1988-07-15',
                'CNI' => 'INV456',
            ],
            'reservation' => [
                'date_debut' => now()->addDays(20)->format('Y-m-d'),
                'date_fin' => now()->addDays(24)->format('Y-m-d'),
                'nombre_personnes' => 2,
            ],
            'chambre_id' => $chambre->chambre_id,
        ]);

        // Assert
        $this->assertDatabaseHas('factures', [
            'reservation_id' => $reservation->reservation_id,
            'nature' => 'provisoire',
            'statut' => 'impayée',
        ]);
    }

    /** @test */
    public function it_handles_checkout_with_final_invoice()
    {
        // Arrange
        $reservation = Reservation::factory()->create([
            'statut' => 'check-in',
        ]);

        // Act
        $updatedReservation = $this->hotelService->updateStatus(
            $reservation->reservation_id,
            'check-out'
        );

        // Assert
        $this->assertEquals('check-out', $updatedReservation->statut);
        
        $finalInvoice = $updatedReservation->factures()
            ->where('nature', 'finale')
            ->first();
            
        $this->assertNotNull($finalInvoice);
    }
}
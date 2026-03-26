<?php

namespace App\Http\Controllers\Api\Hotel;

use App\Http\Controllers\Controller;
use App\Models\Facture;
use App\Models\ReservationService;
use App\Services\Hotel\ServiceBookingManager;
use App\Http\Requests\Hotel\StoreReservationServiceRequest;
use App\Services\Facture\FacturePdfService;
use App\Services\Hotel\ServicePaymentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class ReservationServiceController extends Controller
{
    
    public function __construct(
        protected ServiceBookingManager $servicebookingManager,
        protected ServicePaymentService $servicePaymentService,
        protected readonly FacturePdfService $pdfService
    ) {}

     //Récupérer l'hotel_id de l'utilisateur connecté
    private function getAuthHotelId()
    {
        $user = auth()->user();
        if (!$user || !$user->hotel) {
            abort(403, 'Vous devez être associé à un hôtel');
        }
        return  $user->hotel->idHotel;
    }

    /**
     * 🔥 NOUVEAU : Récupérer les réservations d'hébergement actives (pour le select)
     */
    public function getActiveReservations(Request $request)
    {
        try {
            $hotelId = $this->getAuthHotelId();
            
            $reservations = \App\Models\Reservation::with(['client', 'chambre'])
                ->whereHas('chambre', function ($query) use ($hotelId) {
                    $query->where('idHotel', $hotelId);
                })
                ->whereIn('statut', ['confirmée', 'check-in'])
                ->whereDate('date_debut', '<=', now()->addDays(30)) // Dans les 30 prochains jours
                ->whereDate('date_fin', '>=', now()) // Pas encore parties
                ->orderBy('date_debut', 'asc')
                ->get()
                ->map(function ($reservation) {
                    return [
                        'id' => $reservation->reservation_id,
                        'reference' => $reservation->reference ?? "RES-{$reservation->reservation_id}",
                        'client_name' => $reservation->client 
                            ? trim("{$reservation->client->prenom} {$reservation->client->nom}")
                            : 'Client inconnu',
                        'check_in' => $reservation->date_debut,
                        'check_out' => $reservation->date_fin,
                        'room' => $reservation->chambre->numero_chambre ?? 'N/A',
                        'status' => $reservation->statut,
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $reservations
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Créer une réservation de service
     */
    public function store(StoreReservationServiceRequest $request)
    {
        $data = $request->validated();

        try {
            $booking = $this->servicebookingManager->bookService($data);

            return response()->json([
                'success' => true,
                'message' => 'Réservation créée avec succès',
                'data' => $booking
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Liste des réservations de services
     */
    public function index(Request $request)
    {
        try {
            $query = ReservationService::with(['service', 'reservation']);

            // Filtres
            if ($request->has('reservation_id')) {
                $query->forReservation($request->reservation_id);
            }

            if ($request->has('status')) {
                $query->byStatus($request->status);
            }

            if ($request->has('payment_status')) {
                $query->byPaymentStatus($request->payment_status);
            }

            if ($request->has('service_date')) {
                $query->forDate($request->service_date);
            }

            if ($request->has('upcoming')) {
                $query->upcoming();
            }

            // Tri
            $sortBy = $request->get('sort_by', 'service_date');
            $sortOrder = $request->get('sort_order', 'asc');
            $query->orderBy($sortBy, $sortOrder);

            // Pagination
            $perPage = $request->get('per_page', 15);
            $bookings = $query->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $bookings
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Détails d'une réservation
     */
    public function show($id)
    {
        try {
            $booking = ReservationService::with([
                'service',
                'reservation',
                'assignedStaff',
                'confirmedByStaff'
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $booking
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Réservation non trouvée'
            ], 404);
        }
    }

    /**
     * Confirmer une réservation
     */
    public function confirm(Request $request, $id)
    {
        try {
            $staffId = $request->user()->id ?? null;
            $booking = $this->servicebookingManager->confirmBooking($id, $staffId);

            return response()->json([
                'success' => true,
                'message' => 'Réservation confirmée avec succès',
                'data' => $booking
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Start une réservation
     */
    public function start(Request $request, $id)
    {
        try {
            $staffId = $request->user()->id ?? null;
            $booking = $this->servicebookingManager->startBooking($id, $staffId);

            return response()->json([
                'success' => true,
                'message' => 'Service démarré avec succès',
                'data' => $booking
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }



    /**
     * Annuler une réservation
     */
    public function cancel(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'reason' => 'nullable|string|max:500',
            'refund' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $staffId = $request->user()->id ?? null;
            $booking = $this->servicebookingManager->cancelBooking(
                $id,
                $request->reason,
                $staffId,
                $request->refund ?? false
            );

            return response()->json([
                'success' => true,
                'message' => 'Réservation annulée avec succès',
                'data' => $booking
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Terminer un service
     */
    public function complete(Request $request, $id)
    {
        try {
            $staffId = $request->user()->id ?? null;
            $booking = $this->servicebookingManager->completeBooking($id, $staffId);

            return response()->json([
                'success' => true,
                'message' => 'Service complété avec succès',
                'data' => $booking
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * cloturer un service
     */
    public function close($id)
    {
        try {
            $booking = $this->servicebookingManager->closeBooking($id);

            return response()->json([
                'success' => true,
                'message' => 'Service clôturé avec succès',
                'data' => $booking
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Mettre à jour le paiement
     */
    public function updatePayment(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'amount' => 'required|numeric|min:0',
            'payment_method' => 'nullable|string',
            'transaction_ref' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $booking = ReservationService::findOrFail($id);
            $booking->updatePayment($request->amount);

            return response()->json([
                'success' => true,
                'message' => 'Paiement enregistré avec succès',
                'data' => $booking
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * ✅ NOUVEAU : Paiement direct d'un service
     */
    public function payerService(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'montant'         => 'required|numeric|min:0.01',
            'methode'         => 'required|in:cash,card,transfer',
            'transaction_ref' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors'  => $validator->errors()
            ], 422);
        }

        try {
            $reservationService = ReservationService::with(['service', 'reservation'])
                ->findOrFail($id);

            // Vérifier que le service est terminé
            if (!in_array($reservationService->status, ['completed', 'confirmed'])) {
                return response()->json([
                    'success' => false,
                    'message' => "Le paiement n'est disponible que pour les services confirmés ou terminés"
                ], 400);
            }

            $result = $this->servicePaymentService->payerService(
                $reservationService,
                $validator->validated()
            );

            return response()->json([
                'success' => true,
                'message' => 'Paiement enregistré avec succès',
                'data'    => [
                    'paiement'            => $result['paiement'],
                    'facture'             => $result['facture'],
                    'reservation_service' => $result['reservation_service'],
                    'pdf_url'             => $result['facture']->pdf_path
                        ? asset('storage/' . $result['facture']->pdf_path)
                        : null,
                ]
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * ✅ NOUVEAU : Facturer à la chambre
     */
    public function factureALaChambre($id)
    {
        try {
            $reservationService = ReservationService::with(['service', 'reservation'])
                ->findOrFail($id);

            // Vérifier que c'est un client résident
            if ($reservationService->client_type !== 'guest') {
                return response()->json([
                    'success' => false,
                    'message' => "Seuls les clients résidents peuvent être facturés à la chambre"
                ], 400);
            }

            $result = $this->servicePaymentService->factureALaChambre($reservationService);
\Log::info(['$result facture a chambre'=>$result]);
            return response()->json([
                'success' => true,
                'message' => 'Service facturé à la chambre avec succès',
                'data'    => [
                    'facture'             => $result['facture'],
                    'reservation_service' => $result['reservation_service'],
                    'pdf_url'             => $result['facture']->pdf_path
                        ? asset('storage/' . $result['facture']->pdf_path)
                        : null,
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * ✅ NOUVEAU : Télécharger la facture d'un service
     */
     public function downloadFacture($id)
    {
        try {
            $reservationService = ReservationService::findOrFail($id);

            $facture = Facture::where('type_facture', 'service')
                ->where(function($q) use ($reservationService, $id) {
                    if ($reservationService->reservation_id) {
                        $q->where('reservation_id', $reservationService->reservation_id)
                          ->whereJsonContains('detail_tarification->reservation_service_id', (int) $id);
                    } else {
                        $q->whereNull('reservation_id')
                          ->whereJsonContains('detail_tarification->reservation_service_id', (int) $id);
                    }
                })
                ->firstOrFail();

            // ✅ Utiliser le service injecté
            return $this->pdfService->downloadDirect($facture);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Aucune facture trouvée pour ce service'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Appliquer une réduction
     */
    public function applyDiscount(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'discount_amount' => 'required|numeric|min:0',
            'reason' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $booking = ReservationService::findOrFail($id);
            $booking->applyDiscount($request->discount_amount, $request->reason);

            return response()->json([
                'success' => true,
                'message' => 'Réduction appliquée avec succès',
                'data' => $booking
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * à devloper au futur Assigner du personnel
     */
    /*public function assignStaff(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'staff_id' => 'required|exists:users,idUtilisateur',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $booking = ReservationService::findOrFail($id);
            $booking->assignStaff($request->staff_id);

            return response()->json([
                'success' => true,
                'message' => 'Personnel assigné avec succès',
                'data' => $booking->load('assignedStaff')
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }*/



    /**
     * Historique d'une réservation
     */
    public function history($id)
    {
        try {
            $booking = ReservationService::with('history.performedBy')->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $booking->history
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }
}
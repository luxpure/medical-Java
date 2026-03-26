<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AuthenticationController;

// Hotel Controllers 
use App\Http\Controllers\API\Hotel\StatisticsController;
use App\Http\Controllers\API\Hotel\ReportController;
use App\Http\Controllers\API\Hotel\HotelProfileController;
use App\Http\Controllers\API\Hotel\ChambreController;
use App\Http\Controllers\API\Hotel\ChambreTypeController;
use App\Http\Controllers\Api\Hotel\ServiceManagerController;
use App\Http\Controllers\Api\Hotel\ReservationServiceController;
use App\Http\Controllers\API\Hotel\ReservationController;
use App\Http\Controllers\API\Hotel\CalendrierPMSController;
use App\Http\Controllers\API\Hotel\FactureController;
use App\Http\Controllers\API\Hotel\PaymentController;
use App\Http\Controllers\API\Hotel\ClientController;

use App\Http\Controllers\API\ExtraController;
use App\Http\Controllers\API\NotificationController;
//use App\Http\Controllers\API\StripeWebhookController;
use App\Http\Controllers\API\Agence\AgenceInscriptionController;
use App\Http\Controllers\API\Agence\ClientSearchController;
use App\Http\Controllers\API\Agence\HotelSearchController;
use App\Http\Controllers\API\Agence\HotelServiceController;
//use App\Http\Controllers\API\Public\HotelDetailController;
use App\Http\Controllers\API\Public\PublicPaymentController;
//use App\Http\Controllers\API\Public\HotelBookingEngineController;
use App\Http\Controllers\API\Agence\PaymentAgenceController;
use App\Http\Controllers\API\Agence\AgenceReservationController;
//use App\Http\Controllers\API\Agence\AgenceFactureController;
use App\Http\Controllers\API\Agence\AgenceFactureController;
use App\Http\Controllers\API\Public\BookingEngineController;
use App\Http\Controllers\API\Public\BookingPaymentController;
use App\Http\Controllers\API\Public\FactureDownloadController;
use App\Http\Controllers\API\ContactController;



// ----------------------
// Routes publiques
// ----------------------
Route::post('/hotel/contact', [ContactController::class, 'sendMessage']);

// Routes PUBLIQUES pour le booking engine B2C
Route::prefix('booking')->group(function () {
    // Informations de base de l'hôtel
    Route::get('/hotels/{slug}/info', [BookingEngineController::class, 'getHotelBasicInfo']);
    
    // Recherche des chambres disponibles
    Route::get('/hotels/{slug}/search', [BookingEngineController::class, 'getHotelDetails']);
    
    // Vérification de disponibilité
    Route::post('/availability/check', [BookingEngineController::class, 'checkAvailability']);
    
    // Services d'un hôtel
    //Route::get('/hotels/{hotelId}/services', [HotelServiceController::class, 'getHotelServices']);
    
    //  - Créer une réservation
    Route::post('/reservations/create', [BookingEngineController::class, 'createReservation']);
    Route::get('/factures/{facture}/download',[FactureDownloadController::class, 'download']
    );
});

// ✅ Routes paiement booking engine
Route::prefix('booking/payment')->group(function () {
    Route::post('/create-intent', [BookingPaymentController::class, 'createPaymentIntent']);
    Route::get('/status/{paymentIntentId}', [BookingPaymentController::class, 'checkPaymentStatus']);
});



Route::prefix('search')->group(function () {
    Route::post('/hotels', [HotelSearchController::class, 'search']);
    //Route::get('/hotels/{slug}', [HotelProfileController::class, 'showPublic']);
    Route::get('/suggestions', [HotelSearchController::class, 'suggestions']);
    
});



Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthenticationController::class, 'register']);
    Route::post('/login', [AuthenticationController::class, 'login']);
    Route::post('/logout', [AuthenticationController::class, 'logout']);
    Route::get('/user', [AuthenticationController::class, 'userInfo']);
    Route::post('/verify-admin-code', [AuthenticationController::class, 'verifyAdminCode']);
    Route::get('/email/verify/{id}/{hash}', [AuthenticationController::class, 'verifyEmail'])->name('api.verification.verify');
    Route::post('/forgot-password', [AuthenticationController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthenticationController::class, 'resetPassword']);
});

// ----------------------
// Routes protégées par Sanctum
// ----------------------
Route::middleware('auth:sanctum')->group(function () {

    Route::prefix('payment')->group(function () {
        Route::post('/create-intent', [PaymentAgenceController::class, 'createPaymentIntent']);
        Route::get('/verify/{paymentIntentId}', [PaymentAgenceController::class, 'verifyPaymentIntent']);
    });
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index']);
        Route::get('/stats', [NotificationController::class, 'stats']);
        Route::post('/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::post('/mark-all-read', [NotificationController::class, 'markAllAsRead']);
        Route::delete('/{id}', [NotificationController::class, 'destroy']);
        //Route::post('/', [NotificationController::class, 'store']);
    });


    // ----------------------
    // Admin
    // ----------------------
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/dashboard', fn() => response()->json(['message' => 'Bienvenue Admin']));
    });

    // ----------------------
    // Hôtel
    // ----------------------
    Route::middleware('role:hotel')->prefix('hotel')->group(function () {

        // Info utilisateur / hôtel
        Route::get('/user-info', [AuthenticationController::class, 'getUserInfo']);
        Route::post('/complete-info', [HotelProfileController::class, 'completeHotelInfo']);
        Route::get('/completion-stats',[HotelProfileController::class,'getCompletionStats']);
        Route::get('/info', [HotelProfileController::class, 'getHotelInfo']);
        Route::patch('/update-info', [HotelProfileController::class, 'updateHotelInfo']);

        // ----------------------
        // Chambres
        // ----------------------
        Route::prefix('chambres')->group(function () {
            Route::get('/', [ChambreController::class, 'index']);
            Route::post('/', [ChambreController::class, 'store']);
            Route::put('/{id}', [ChambreController::class, 'update']);
            Route::delete('/{id}', [ChambreController::class, 'destroy']);
            Route::get('/equipements', [ChambreController::class, 'getEquipementsChambre']);
            Route::get('/types', [ChambreController::class, 'getTypesChambre']);
            Route::get('/export-excel', [ChambreController::class, 'exportExcel']);
            Route::get('/export-pdf', [ChambreController::class, 'exportPdf']);
        });
        // ----------------------
        // Type Chambres
        // ----------------------
        Route::prefix('TypeChambre')->group(function () {
            Route::get('/stats', [ChambreTypeController::class, 'stats']);
            Route::get('/', [ChambreTypeController::class, 'index']);
            Route::get('/{id}', [ChambreTypeController::class, 'show']);
            Route::post('/', [ChambreTypeController::class, 'store']);
            Route::put('/{id}', [ChambreTypeController::class, 'update']); // POST car FormData
            Route::delete('/{id}', [ChambreTypeController::class, 'destroy']);
        });

         // ----------------------
        // Services Extras (SPa,...)
        // ----------------------
        Route::prefix('services')->group(function () {
            Route::get('/list', [ServiceManagerController::class, 'index']);
            Route::post('/create', [ServiceManagerController::class, 'store']);
            Route::post('/update/{id}', [ServiceManagerController::class, 'update']);
            Route::delete('/delete/{id}', [ServiceManagerController::class, 'destroy']);
            Route::get('/show/{id}', [ServiceManagerController::class, 'show']);
            Route::get('/categories', [ServiceManagerController::class, 'categories']);
            Route::get('/popular', [ServiceManagerController::class, 'popular']);
            Route::post('/{id}/toggle-status', [ServiceManagerController::class, 'toggleStatus']);
            Route::post('/{id}/toggle-popular', [ServiceManagerController::class, 'togglePopular']); 
            Route::get('/{id}/available-slots', [ServiceManagerController::class, 'availableSlots']);
            Route::get('/{id}/statistics', [ServiceManagerController::class, 'statistics']);
            Route::post('/{id}/check-conflicts', [ServiceManagerController::class, 'checkConflicts']);
        });

        // ----------------------
        // Réservations
        // ----------------------
        Route::prefix('reservations')->group(function () {
            Route::get('/Chambre/disponibles', [ReservationController::class, 'availableChambres']);
            Route::get('/', [ReservationController::class, 'index']);
            Route::post('/', [ReservationController::class, 'store']);
            Route::get('/{id}', [ReservationController::class, 'show']);
            Route::put('/{id}', [ReservationController::class, 'update']);
            Route::patch('/{id}/status', [ReservationController::class, 'changeStatus']);
            Route::delete('/{id}', [ReservationController::class, 'destroy']);
            Route::post('/{id}/extras', [ExtraController::class, 'addExtra']);
            Route::post('/{id}/payment', [ReservationController::class, 'enregistrerPaiement']);
        });


        // ----------------------
        // Réservations des services extrat
        // ----------------------
        Route::prefix('reservation-services')->group(function () {
            // Liste des réservations actives (pour le select)
            Route::get('/active-reservations', [ReservationServiceController::class, 'getActiveReservations']);
            //CRUD
            Route::get('/', [ReservationServiceController::class, 'index']);
            Route::post('/', [ReservationServiceController::class, 'store']);
            Route::get('/{id}', [ReservationServiceController::class, 'show']);
            Route::get('/{id}/history', [ReservationServiceController::class, 'history']);
            
            // Actions
            Route::post('/{id}/start', [ReservationServiceController::class, 'start']);
            Route::post('/{id}/confirm', [ReservationServiceController::class, 'confirm']);
            Route::post('/{id}/cancel', [ReservationServiceController::class, 'cancel']);
            Route::post('/{id}/complete', [ReservationServiceController::class, 'complete']);
            Route::post('/{id}/close', [ReservationServiceController::class, 'close']);
            
            // Paiement & Réductions
            Route::post('/{id}/payment', [ReservationServiceController::class, 'updatePayment']);
            Route::post('/{id}/discount', [ReservationServiceController::class, 'applyDiscount']);
            Route::post('/{id}/payer',[ReservationServiceController::class, 'payerService']);
            Route::post('/{id}/facturer-chambre',[ReservationServiceController::class, 'factureALaChambre']);
            Route::get('/{id}/facture/download',[ReservationServiceController::class, 'downloadFacture']);
            
            // Personnel
            //Route::post('/{id}/assign-staff', [ReservationServiceController::class, 'assignStaff']);
        });

        Route::prefix('calendrier')->group(function () {
            //Obtenir les types de chambres avec disponibilités
            Route::get('/room-types', [CalendrierPMSController::class, 'getRoomTypes']);
            //Obtenir les chambres
            Route::get('/chambres', [CalendrierPMSController::class, 'getChambres']);
            //Obtenir les réservations pour le calendrier
            Route::get('/reservations', [CalendrierPMSController::class, 'getReservations']);
            //Créer une nouvelle réservation
            Route::post('/reservations', [CalendrierPMSController::class, 'createReservation']);
            //Rechercher des clients existants
            Route::get('/clients/search', [CalendrierPMSController::class, 'searchClients']);
        });

        // ----------------------
        // Clients
        // ----------------------
        Route::prefix('clients')->group(function () {
            Route::get('/', [ClientController::class, 'index']);
            Route::get('/statistics', [ClientController::class, 'statistics']);
            Route::get('/export-excel', [ClientController::class, 'exportExcel']);
            Route::get('/export-pdf', [ClientController::class, 'exportPDF']);
            Route::get('/{id}', [ClientController::class, 'show']);
            
        });

        // ----------------------
        // Factures
        // ----------------------
        Route::prefix('factures')->group(function () {
            Route::get('/', [FactureController::class, 'index']);
            Route::get('/summary', [FactureController::class, 'summary']);
            Route::get('/download/reservation/{reservationId}', [FactureController::class, 'downloadByReservation']);
            Route::get('/download/nature/{reservationId}/{nature}', [FactureController::class, 'downloadByNature']);
            Route::post('/{id}/paiements', [FactureController::class, 'storePaiement']);
        });


        // ----------------------
        // Paiements
        // ----------------------
        Route::prefix('contact')->group(function () {
            // 📋 Liste des messages avec pagination et filtres
            Route::get('/messages', [ContactController::class, 'getHotelMessages']);
            // 📊 Statistiques des messages
            Route::get('/stats', [ContactController::class, 'getStats']);  
            // 📄 Détail d'un message spécifique
            Route::get('/messages/{messageId}', [ContactController::class, 'getMessage']);
            // ✅ Marquer un message comme lu
            Route::patch('/messages/{messageId}/mark-as-read', [ContactController::class, 'markAsRead']);
            // ✅ Marquer plusieurs messages comme lus
            Route::post('/messages/mark-multiple-as-read', [ContactController::class, 'markMultipleAsRead']);
            // 🔄 Changer le statut d'un message
            Route::patch('/messages/{messageId}/status', [ContactController::class, 'updateStatus']);
            // 🗑️ Supprimer (archiver) un message
            Route::delete('/messages/{messageId}', [ContactController::class, 'deleteMessage']);
            // 📥 Exporter les messages en CSV
            Route::get('/messages/export/csv', [ContactController::class, 'exportCSV']);
            // ✅ NOUVELLE ROUTE : Répondre à un message
            Route::post('/messages/{messageId}/repondre', [ContactController::class, 'repondreMessage']);
        });

        // ----------------------
        // Paiements
        // ----------------------
        Route::prefix('paiements')->group(function () {
        // Liste et statistiques
        Route::get('/', [PaymentController::class, 'index']);
        Route::get('/stats', [PaymentController::class, 'stats']);
        
        Route::get('/{paiementId}', [PaymentController::class, 'show']);

        Route::get('/{paiementId}/recu', [PaymentController::class, 'downloadRecu']);

        Route::post('/manual', [PaymentController::class, 'createManual']);
    });

        // ----------------------
        // Rapports
        // ----------------------
        Route::prefix('dashboard')->group(function () {
            // Rapports PDF
            Route::match(['get', 'post'], '/reports-pdf', [ReportController::class, 'exportPdf']);

            // Statistiques pour le dashboard
            Route::match(['get', 'post'], '/statistics', [StatisticsController::class, 'dashboard']);
            Route::match(['get', 'post'], '/charts', [StatisticsController::class, 'charts']);
            Route::get('/recent-reservations', [StatisticsController::class, 'recentReservations']);
        });

        // ----------------------
        // Services & équipements hôtel
        // ----------------------
        Route::get('/equipements', [HotelProfileController::class, 'getEquipements']);
        Route::get('/services', [HotelProfileController::class, 'getServices']);
        Route::get('/regles-maison', [HotelProfileController::class, 'getReglesMaison']);

        // ----------------------
        // Photos hôtel
        // ----------------------
        Route::post('/photos', [HotelProfileController::class, 'uploadPhoto']);
        Route::delete('/photos/{id}', [HotelProfileController::class, 'deletePhoto']);
    });

    // ----------------------
    // Agence
    // ----------------------
    Route::middleware('role:agence')->prefix('agence')->group(function () {
        Route::post('/validate-step/{step}', [AgenceInscriptionController::class, 'validateStep']);
        Route::post('/complete-info', [AgenceInscriptionController::class, 'completeInfo']);
        Route::get('/info', [AgenceInscriptionController::class, 'getAgenceInfo']);
        // Mise à jour complète des informations de l'agence
        Route::put('/infos/update', [AgenceInscriptionController::class, 'updateAgenceInfo']);
        // Mise à jour partielle des informations (PATCH)
        Route::patch('/infos/update', [AgenceInscriptionController::class, 'patchAgenceInfo']);

        Route::post('/hotel-search', [HotelSearchController::class, 'search']);
        Route::get('/hotel-search/detail/{hotelSlug}', [HotelSearchController::class, 'details']);
        Route::get('/hotel/{hotelId}/services', [HotelServiceController::class, 'getHotelServices']);

        Route::post('/reservation/create', [AgenceReservationController::class, 'create']);
        Route::get('/reservation/{id}', [AgenceReservationController::class, 'show']);

        // Recherche de clients
        Route::prefix('clients')->group(function () {
            Route::get('/search', [ClientSearchController::class, 'quickSearch']);
            Route::get('/recent', [ClientSearchController::class, 'getRecentClients']);
            /*Route::post('/advanced-search', [ClientSearchController::class, 'advancedSearch']);
            Route::get('/check-email', [ClientSearchController::class, 'checkEmail']);
            Route::post('/check-duplicates', [ClientSearchController::class, 'checkDuplicates']);
            Route::get('/stats', [ClientSearchController::class, 'getStats']);
            Route::post('/store', [ClientSearchController::class, 'store']);
            Route::put('/{id}', [ClientSearchController::class, 'update']);*/
        });

        Route::prefix('factures')->group(function () {

            Route::get('/{facture_id}/download', [AgenceFactureController::class, 'downloadFactureAgence']);
            Route::post('/{facture_id}/regenerate', [AgenceFactureController::class, 'regenerate']);
            
            // Liste et filtrage des factures
            Route::get('/', [AgenceFactureController::class, 'index']);
            
            // Détails d'une facture
            Route::get('/{id}', [AgenceFactureController::class, 'show']);
                        
            // Dashboard stats (combine plusieurs indicateurs)
            Route::get('/stats/dashboard', [AgenceFactureController::class, 'statistiques']);
            
            // Télécharger le PDF d'une facture
            Route::get('/{id}/pdf', [AgenceFactureController::class, 'downloadFactureAgence']);
            
            // Exporter MES factures en CSV
            Route::get('/export/csv', [AgenceFactureController::class, 'exportCSV']);
        });
    });

});


Route::get('/health', function() {
    return response()->json([
        'status' => 'healthy',
        'timestamp' => now(),
        'service' => 'Laravel Backend'
    ]);
});

require __DIR__ . '/channels.php';
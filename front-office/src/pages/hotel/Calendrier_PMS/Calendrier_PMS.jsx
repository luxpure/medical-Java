import { useState } from 'react';
import { Calendar, Info, CheckCircle } from 'lucide-react';
import RoomTypeSelector from './components/RoomTypeSelector';
import InteractiveCalendar from './components/InteractiveCalendar';
import ReservationModal from './components/ReservationModal';
import { useCalendrierPMS } from './hooks/useCalendrierPMS';

/**
 * 🗓️ Calendrier PMS Interactif - Version Optimisée
 * Avec sélection de type, dates interactives et modal auto-rempli
 */
const Calendrier_PMS = () => {
  // ==================== HOOK PERSONNALISÉ ====================
  const {
    // États
    selectedRoomType,
    selectedDateRange,
    notification,
    
    // Données API
    roomTypes,
    availableRooms,
    reservations,
    
    // États de chargement
    isLoading,
    isCalendarLoading,
    isCreating,
    
    // Handlers
    handleRoomTypeSelect,
    handleDateRangeSelect,
    handleReservationSubmit,
    searchClientsQuery,
    setNotification,
  } = useCalendrierPMS();

  // ==================== ÉTATS LOCAUX ====================
  const [showReservationModal, setShowReservationModal] = useState(false);

  // ==================== HANDLERS ====================
  
  /**
   * Gérer la sélection de dates et ouvrir le modal
   */
  const handleDateSelect = (dateRange) => {
    handleDateRangeSelect(dateRange);
    
    // Vérifier s'il y a des chambres disponibles
    if (!availableRooms || availableRooms.length === 0) {
      setNotification({
        type: 'error',
        message: 'Aucune chambre disponible pour ces dates'
      });
      return;
    }
    
    // Ouvrir le modal
    setShowReservationModal(true);
  };

  /**
   * Soumettre la réservation
   */
  const handleSubmit = async (reservationData) => {
    const success = await handleReservationSubmit(reservationData);
    
    if (success) {
      setShowReservationModal(false);
    }
  };

  // ==================== LOADER GLOBAL ====================
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-16 w-16 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold text-lg">Chargement du calendrier...</p>
        </div>
      </div>
    );
  }

  // ==================== RENDER ====================
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-4 md:p-6">
      <div className="max-w-[1800px] mx-auto">
        
        {/* ==================== HEADER ==================== */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 md:p-8 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl blur-xl opacity-50"></div>
              <div className="relative p-3 md:p-4 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl">
                <Calendar className="h-8 w-8 md:h-10 md:w-10 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Calendrier PMS 
              </h1>
              <p className="text-gray-600 mt-1 md:mt-2 text-sm md:text-base">
                Créez des réservations en 3 étapes : Type → Dates → Détails
              </p>
            </div>
          </div>

          {/* ==================== PROGRESS STEPS ==================== */}
          <div className="flex items-center justify-center gap-3 md:gap-6 mt-6">
            <Step 
              number="1" 
              title="Type de chambre" 
              completed={!!selectedRoomType}
              active={!selectedRoomType}
            />
            <ProgressBar active={!!selectedRoomType} />
            <Step 
              number="2" 
              title="Dates" 
              completed={!!selectedDateRange}
              active={!!selectedRoomType && !selectedDateRange}
            />
            <ProgressBar active={!!selectedDateRange} />
            <Step 
              number="3" 
              title="Confirmation" 
              completed={false}
              active={!!selectedDateRange}
            />
          </div>
        </div>

        {/* ==================== NOTIFICATION ==================== */}
        {notification && (
          <Notification 
            type={notification.type} 
            message={notification.message}
            onClose={() => setNotification(null)}
          />
        )}

        {/* ==================== ÉTAPE 1 : SÉLECTION TYPE ==================== */}
        <RoomTypeSelector
          roomTypes={roomTypes}
          selectedType={selectedRoomType}
          onSelectType={handleRoomTypeSelect}
        />

        {/* ==================== ÉTAPE 2 : SÉLECTION DATES ==================== */}
        {selectedRoomType && (
          <div className="animate-fade-in" key={selectedRoomType}>
            <InteractiveCalendar
              selectedRoomType={selectedRoomType}
              rooms={availableRooms}
              reservations={reservations}
              onDateRangeSelect={handleDateSelect}
              isLoading={isCalendarLoading}
            />
          </div>
        )}

        {/* ==================== ÉTAPE 3 : MODAL CONFIRMATION ==================== */}
        {showReservationModal && selectedDateRange && (
          <ReservationModal
            isOpen={showReservationModal}
            onClose={() => setShowReservationModal(false)}
            reservationData={selectedDateRange} 
            availableRooms={availableRooms} 
            onSubmit={handleSubmit}
            searchClientsQuery={searchClientsQuery}
            isSubmitting={isCreating}
          />
        )}
      </div>
    </div>
  );
};

// ==================== SOUS-COMPOSANTS ====================

/**
 * 🎯 Composant Step pour les étapes
 */
const Step = ({ number, title, completed, active }) => (
  <div className="flex items-center gap-2 md:gap-3">
    <div className={`
      w-8 h-8 md:w-12 md:h-12 rounded-full flex items-center justify-center 
      font-bold text-sm md:text-lg transition-all duration-300
      ${completed 
        ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg scale-110' 
        : active 
        ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg scale-110 animate-pulse' 
        : 'bg-gray-200 text-gray-500'
      }
    `}>
      {completed ? '✓' : number}
    </div>
    <span className={`
      hidden md:inline font-semibold text-sm md:text-base
      ${completed || active ? 'text-gray-900' : 'text-gray-500'}
    `}>
      {title}
    </span>
  </div>
);

/**
 * 📊 Barre de progression entre les étapes
 */
const ProgressBar = ({ active }) => (
  <div className="h-1 w-12 md:w-20 bg-gray-200 rounded-full overflow-hidden">
    <div 
      className={`
        h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full 
        transition-all duration-500 ease-in-out
        ${active ? 'w-full' : 'w-0'}
      `}
    />
  </div>
);

/**
 * 🔔 Composant Notification
 */
const Notification = ({ type, message, onClose }) => (
  <div className={`
    mb-6 px-4 md:px-6 py-3 md:py-4 rounded-xl shadow-lg border-2 
    flex items-center gap-3 animate-fade-in relative
    ${type === 'success' 
      ? 'bg-green-50 border-green-200 text-green-800' 
      : 'bg-red-50 border-red-200 text-red-800'
    }
  `}>
    {type === 'success' ? (
      <CheckCircle className="h-5 w-5 md:h-6 md:w-6 flex-shrink-0" />
    ) : (
      <Info className="h-5 w-5 md:h-6 md:w-6 flex-shrink-0" />
    )}
    <p className="font-bold text-sm md:text-lg flex-1">{message}</p>
    <button
      onClick={onClose}
      className="ml-auto p-1 hover:bg-black/5 rounded-lg transition-colors"
    >
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
      </svg>
    </button>
  </div>
);

// ==================== DISPLAY NAMES ====================
Calendrier_PMS.displayName = 'Calendrier_PMS';
Step.displayName = 'Step';
ProgressBar.displayName = 'ProgressBar';
Notification.displayName = 'Notification';

export default Calendrier_PMS;
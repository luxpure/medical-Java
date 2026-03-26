import { useState } from 'react';
import { Calendar, CheckCircle, Info } from 'lucide-react';

import { useCalendrierPMS }  from './hooks/useCalendrierPMS';
import RoomTypeSelector      from './components/RoomTypeSelector';
import InteractiveCalendar   from './components/InteractiveCalendar';
import ReservationModal      from './components/ReservationModal';

// ── Wizard Steps ─────────────────────────────────────────────
const WizardSteps = ({ selectedRoomType, selectedDateRange }) => {
  const steps = [
    { id: 1, label: 'Type',         done: !!selectedRoomType,  active: !selectedRoomType },
    { id: 2, label: 'Dates',        done: !!selectedDateRange, active: !!selectedRoomType && !selectedDateRange },
    { id: 3, label: 'Confirmation', done: false,               active: !!selectedDateRange },
  ];
  return (
    <div className="flex items-center gap-2">
      {steps.map((step, i) => (
        <div key={step.id} className="flex items-center gap-2">
          <div className={`
            flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all
            ${step.done   ? 'bg-emerald-100 text-emerald-700' :
              step.active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' :
                            'bg-slate-100 text-slate-400'}
          `}>
            <span className={`
              w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black
              ${step.done   ? 'bg-emerald-500 text-white' :
                step.active ? 'bg-white/30' : 'bg-slate-200 text-slate-400'}
            `}>
              {step.done ? '✓' : step.id}
            </span>
            {step.label}
          </div>
          {i < steps.length - 1 && (
            <div className={`h-px w-6 rounded-full ${step.done ? 'bg-emerald-400' : 'bg-slate-200'}`} />
          )}
        </div>
      ))}
    </div>
  );
};

// ── Composant principal ──────────────────────────────────────
const Calendrier_PMS = () => {
  const {
    selectedRoomType,
    selectedDateRange,
    currentDate,
    notification,
    roomTypes,
    availableRooms,
    reservations,
    isLoading,
    isCalendarLoading,
    isCreating,
    handleRoomTypeSelect,
    handleDateRangeSelect,
    handleReservationSubmit,
    handlePrevMonth,
    handleNextMonth,
    handleToday,
    searchClientsQuery,
    setNotification,
  } = useCalendrierPMS();

  const [showModal, setShowModal] = useState(false);

  // ── États remontés ici pour survivre au rechargement du calendrier ──
  // Si ces états étaient dans InteractiveCalendar, le loader les effacerait
  const [checkInDate,              setCheckInDate]              = useState(null);
  const [checkOutDate,             setCheckOutDate]             = useState(null);
  const [isSelectingCheckOut,      setIsSelectingCheckOut]      = useState(false);

  // Réinitialise les dates quand on change de type de chambre
  const handleRoomTypeSelectWithReset = (typeName) => {
    handleRoomTypeSelect(typeName);
    setCheckInDate(null);
    setCheckOutDate(null);
    setIsSelectingCheckOut(false);
  };

  const handleDateSelect = (dateRange) => {
    handleDateRangeSelect(dateRange);
    if (!availableRooms?.length) {
      setNotification({ type: 'error', message: 'Aucune chambre disponible pour ces dates' });
      return;
    }
    setShowModal(true);
  };

  const handleSubmit = async (reservationData) => {
    const success = await handleReservationSubmit(reservationData);
    if (success) {
      setShowModal(false);
      // Reset dates après réservation réussie
      setCheckInDate(null);
      setCheckOutDate(null);
      setIsSelectingCheckOut(false);
    }
  };

  const currentType = roomTypes.find(t => t.name === selectedRoomType);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-14 w-14 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-500 font-semibold">Chargement du calendrier...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      {/* TOP BAR */}
      <header className="bg-white border-b border-slate-100 px-6 py-3 flex items-center justify-between shadow-sm z-10 flex-none">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-xl shadow-md">
            <Calendar className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-800 leading-none">Calendrier PMS</h1>
            <p className="text-[11px] text-slate-400 mt-0.5">Gestion des réservations hôtelières</p>
          </div>
        </div>

        <WizardSteps selectedRoomType={selectedRoomType} selectedDateRange={selectedDateRange} />

        {selectedRoomType && (
          <div className="hidden lg:flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-semibold">
            <CheckCircle className="h-4 w-4 text-indigo-500" />
            {selectedRoomType}
            {currentType && <span className="text-indigo-400 font-normal">· {currentType.price} MAD</span>}
          </div>
        )}
      </header>

      {/* NOTIFICATION */}
      {notification && (
        <div className={`
          mx-4 mt-3 px-5 py-3 rounded-xl border flex items-center gap-3 text-sm font-semibold shadow-sm flex-none
          ${notification.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-red-50 border-red-200 text-red-700'}
        `}>
          {notification.type === 'success'
            ? <CheckCircle className="h-4 w-4 flex-none" />
            : <Info className="h-4 w-4 flex-none" />}
          <span className="flex-1">{notification.message}</span>
          <button onClick={() => setNotification(null)} className="opacity-60 hover:opacity-100 transition-opacity">✕</button>
        </div>
      )}

      {/* LAYOUT PRINCIPAL */}
      <main className="flex flex-1 gap-4 p-4 overflow-hidden" style={{ minHeight: 0 }}>

        {/* Sidebar types — pas de scroll natif, géré en interne */}
        <div className="flex-none flex flex-col" style={{ width: 220 }}>
          <RoomTypeSelector
            roomTypes={roomTypes}
            selectedType={selectedRoomType}
            onSelectType={handleRoomTypeSelectWithReset}
          />
        </div>

        {/* Grand calendrier */}
        <div className="flex-1 min-w-0 flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
          {selectedRoomType ? (
            <InteractiveCalendar
              rooms={availableRooms}
              reservations={reservations}
              onDateRangeSelect={handleDateSelect}
              isLoading={isCalendarLoading}
              currentDate={currentDate}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              onToday={handleToday}
              // ── États remontés : survivent au changement de mois ──
              checkInDate={checkInDate}
              checkOutDate={checkOutDate}
              isSelectingCheckOut={isSelectingCheckOut}
              onCheckInChange={setCheckInDate}
              onCheckOutChange={setCheckOutDate}
              onSelectingCheckOutChange={setIsSelectingCheckOut}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-300 select-none px-8 text-center">
              <Calendar className="h-20 w-20 mb-4 opacity-20" />
              <p className="text-xl font-bold text-slate-400">Sélectionnez un type de chambre</p>
              <p className="text-sm text-slate-300 mt-1 mb-6">pour afficher le calendrier des disponibilités</p>
              {roomTypes.length > 0 && (
                <div className="flex gap-2 flex-wrap justify-center">
                  {roomTypes.map(t => (
                    <button
                      key={t.name}
                      onClick={() => handleRoomTypeSelectWithReset(t.name)}
                      className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-sm font-semibold border border-indigo-100 transition-colors"
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* MODAL RÉSERVATION */}
      {showModal && selectedDateRange && (
        <ReservationModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          reservationData={selectedDateRange}
          availableRooms={availableRooms}
          onSubmit={handleSubmit}
          searchClientsQuery={searchClientsQuery}
          isSubmitting={isCreating}
        />
      )}
    </div>
  );
};

Calendrier_PMS.displayName = 'Calendrier_PMS';
export default Calendrier_PMS;
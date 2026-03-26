import { useMemo, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Info, XCircle } from 'lucide-react';

/**
 * 📅 Calendrier interactif avec désactivation des dates indisponibles
 */
const InteractiveCalendar = ({ 
  selectedRoomType,
  rooms = [],
  reservations = [],
  onDateRangeSelect,
  isLoading = false
}) => {
  // ==================== ÉTATS ====================
  const [currentDate, setCurrentDate] = useState(new Date());
  const [checkInDate, setCheckInDate] = useState(null);
  const [checkOutDate, setCheckOutDate] = useState(null);
  const [isSelectingCheckOut, setIsSelectingCheckOut] = useState(false);

  // ==================== CONSTANTES ====================
  const weekDays = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  // ==================== CALCULS OPTIMISÉS ====================

  /**
   * Générer les jours du mois
   */
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const firstDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    const days = [];
    
    // Jours du mois précédent
    const prevMonth = new Date(year, month, 0);
    const prevMonthLastDay = prevMonth.getDate();
    
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false
      });
    }
    
    // Jours du mois actuel
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true
      });
    }
    
    // Jours du mois suivant
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false
      });
    }
    
    return days;
  }, [currentDate]);

  /**
   * Obtenir les réservations pour une date donnée
   */
  const getReservationsForDate = useCallback((date) => {
    if (!reservations || reservations.length === 0) return [];
    
    return reservations.filter(res => {
      const resDate = new Date(res.date_arrivee);
      const resEndDate = new Date(res.date_depart);
      const checkDate = new Date(date);
      
      // Normaliser les heures
      checkDate.setHours(0, 0, 0, 0);
      resDate.setHours(0, 0, 0, 0);
      resEndDate.setHours(0, 0, 0, 0);
      
      return checkDate >= resDate && checkDate < resEndDate;
    });
  }, [reservations]);

  /**
   * Calculer la disponibilité pour une date
   */
  const getRoomAvailability = useCallback((date) => {
    if (!rooms || rooms.length === 0) return 0;
    
    const dayReservations = getReservationsForDate(date);
    const totalRooms = rooms.length;
    const occupiedRooms = new Set(dayReservations.map(r => r.chambre_id)).size;
    
    return Math.max(0, totalRooms - occupiedRooms);
  }, [rooms, getReservationsForDate]);

  /**
   * Vérifier si une date est dans la plage sélectionnée
   */
  const isDateInRange = useCallback((date) => {
    if (!checkInDate || !checkOutDate) return false;
    return date > checkInDate && date < checkOutDate;
  }, [checkInDate, checkOutDate]);

  /**
   * Vérifier si c'est aujourd'hui
   */
  const isToday = useCallback((date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }, []);

  /**
   * Vérifier si la date est passée
   */
  const isPast = useCallback((date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  }, []);

  /**
   * Vérifier si la date est cliquable (disponible)
   */
  const isDateClickable = useCallback((day) => {
    if (!day.isCurrentMonth) return false;
    if (isPast(day.date)) return false;
    
    const available = getRoomAvailability(day.date);
    return available > 0;
  }, [isPast, getRoomAvailability]);

  // ==================== HANDLERS ====================

  /**
   * Gérer le clic sur une date
   */
  const handleDateClick = useCallback((day) => {
    // Vérifier si la date est cliquable
    if (!isDateClickable(day)) return;
    
    const clickedDate = new Date(day.date);
    
    if (!checkInDate || (checkInDate && checkOutDate)) {
      // Sélection du check-in
      setCheckInDate(clickedDate);
      setCheckOutDate(null);
      setIsSelectingCheckOut(true);
    } else if (isSelectingCheckOut) {
      // Sélection du check-out
      if (clickedDate <= checkInDate) {
        // Si la date est avant ou égale au check-in, réinitialiser
        setCheckInDate(clickedDate);
        setCheckOutDate(null);
      } else {
        // Vérifier que toutes les dates entre check-in et check-out sont disponibles
        const isRangeAvailable = checkAvailabilityInRange(checkInDate, clickedDate);
        
        if (!isRangeAvailable) {
          alert('⚠️ Certaines dates dans cette période ne sont pas disponibles. Veuillez sélectionner une autre période.');
          return;
        }
        
        setCheckOutDate(clickedDate);
        setIsSelectingCheckOut(false);
        
        // Calculer les nuits
        const nights = Math.ceil((clickedDate - checkInDate) / (1000 * 60 * 60 * 24));
        
        // Appeler le callback avec les dates sélectionnées
        onDateRangeSelect({
          checkIn: checkInDate,
          checkOut: clickedDate,
          nights
        });
      }
    }
  }, [checkInDate, checkOutDate, isSelectingCheckOut, onDateRangeSelect, isDateClickable]);

  /**
   * Vérifier la disponibilité sur une plage de dates
   */
  const checkAvailabilityInRange = useCallback((startDate, endDate) => {
    const currentCheck = new Date(startDate);
    currentCheck.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);
    
    while (currentCheck < end) {
      const available = getRoomAvailability(currentCheck);
      if (available === 0) {
        return false;
      }
      currentCheck.setDate(currentCheck.getDate() + 1);
    }
    
    return true;
  }, [getRoomAvailability]);

  /**
   * Obtenir les classes CSS pour une cellule
   */
  const getCellStyle = useCallback((day) => {
    const date = day.date;
    const available = getRoomAvailability(date);
    const past = isPast(date);
    const today = isToday(date);
    const isCheckIn = checkInDate && date.toDateString() === checkInDate.toDateString();
    const isCheckOut = checkOutDate && date.toDateString() === checkOutDate.toDateString();
    const inRange = isDateInRange(date);
    const isUnavailable = available === 0;
    const clickable = isDateClickable(day);

    let classes = 'relative h-16 p-2 border border-gray-100 transition-all duration-300 ';
    
    if (!day.isCurrentMonth) {
      classes += 'bg-gray-50/30 opacity-50 cursor-not-allowed ';
    } else if (past) {
      classes += 'bg-gray-100 cursor-not-allowed ';
    } else if (isUnavailable) {
      // CASE INDISPONIBLE - ROUGE ET DÉSACTIVÉE
      classes += 'bg-gradient-to-br from-red-500 to-red-600 cursor-not-allowed opacity-75 ';
    } else if (isCheckIn) {
      classes += 'bg-gradient-to-br from-green-500 to-emerald-600 text-white ring-2 ring-green-400 shadow-xl scale-105 z-10 cursor-pointer ';
    } else if (isCheckOut) {
      classes += 'bg-gradient-to-br from-blue-500 to-blue-600 text-white ring-2 ring-blue-400 shadow-xl scale-105 z-10 cursor-pointer ';
    } else if (inRange) {
      classes += 'bg-gradient-to-br from-blue-100 to-purple-100 cursor-pointer ';
    } else if (today) {
      classes += 'bg-blue-50 ring-2 ring-blue-400 cursor-pointer ';
    } else if (available <= 2) {
      classes += 'bg-yellow-50 hover:bg-yellow-100 cursor-pointer ';
    } else if (clickable) {
      classes += 'bg-white hover:bg-gradient-to-br hover:from-blue-50 hover:to-purple-50 cursor-pointer ';
    } else {
      classes += 'cursor-not-allowed ';
    }

    return classes;
  }, [getRoomAvailability, isPast, isToday, checkInDate, checkOutDate, isDateInRange, isDateClickable]);

  /**
   * Navigation mois précédent
   */
  const handlePrevMonth = useCallback(() => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  }, []);

  /**
   * Navigation mois suivant
   */
  const handleNextMonth = useCallback(() => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  }, []);

  // ==================== LOADER ====================
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-8 md:p-12 text-center">
        <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-600 font-semibold">Chargement des disponibilités...</p>
      </div>
    );
  }

  // ==================== RENDER ====================
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-lg">
      
      {/* ==================== HEADER ==================== */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 md:p-6">
        <div className="flex items-center justify-between mb-3 md:mb-4">
          <button
            onClick={handlePrevMonth}
            className="p-2 hover:bg-white/20 rounded-xl transition-colors"
            aria-label="Mois précédent"
          >
            <ChevronLeft className="h-5 w-5 md:h-6 md:w-6 text-white" />
          </button>
          
          <h3 className="text-xl md:text-2xl font-bold text-white">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          
          <button
            onClick={handleNextMonth}
            className="p-2 hover:bg-white/20 rounded-xl transition-colors"
            aria-label="Mois suivant"
          >
            <ChevronRight className="h-5 w-5 md:h-6 md:w-6 text-white" />
          </button>
        </div>

        {/* Légende */}
        <div className="flex items-center justify-center gap-3 md:gap-6 text-xs md:text-sm text-white/90 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 md:w-4 md:h-4 bg-green-500 rounded"></div>
            <span>Check-in</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 md:w-4 md:h-4 bg-blue-500 rounded"></div>
            <span>Check-out</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 md:w-4 md:h-4 bg-blue-200 rounded"></div>
            <span>Séjour</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 md:w-4 md:h-4 bg-red-500 rounded"></div>
            <span>Complet</span>
          </div>
        </div>
      </div>

      {/* ==================== INFO BAR ==================== */}
      {isSelectingCheckOut && checkInDate && (
        <div className="bg-yellow-50 border-b-2 border-yellow-200 px-4 md:px-6 py-3 md:py-4 flex items-center gap-3">
          <Info className="h-4 w-4 md:h-5 md:w-5 text-yellow-600 flex-shrink-0" />
          <p className="text-yellow-800 font-semibold text-sm md:text-base">
            Sélectionnez la date de départ (Check-out)
          </p>
        </div>
      )}

      {/* ==================== JOURS SEMAINE ==================== */}
      <div className="grid grid-cols-7 bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
        {weekDays.map((day, index) => (
          <div
            key={index}
            className="p-2 md:p-4 text-center font-bold text-gray-700 text-xs md:text-sm"
          >
            {day}
          </div>
        ))}
      </div>

      {/* ==================== GRILLE CALENDRIER ==================== */}
      <div className="grid grid-cols-7">
        {calendarDays.map((day, index) => {
          const available = getRoomAvailability(day.date);
          const isCheckIn = checkInDate && day.date.toDateString() === checkInDate.toDateString();
          const isCheckOut = checkOutDate && day.date.toDateString() === checkOutDate.toDateString();
          const past = isPast(day.date);
          const isUnavailable = available === 0 && day.isCurrentMonth && !past;
          
          return (
            <div
              key={index}
              onClick={() => handleDateClick(day)}
              className={getCellStyle(day)}
            >
              {/* Numéro du jour */}
              <div className={`text-xs md:text-sm font-bold mb-1 ${
                isCheckIn || isCheckOut || isUnavailable ? 'text-white' : 
                !day.isCurrentMonth ? 'text-gray-400' : 
                past ? 'text-gray-400' : 'text-gray-900'
              }`}>
                {day.date.getDate()}
              </div>
              
              {/* Disponibilité ou Icône Indisponible */}
              {day.isCurrentMonth && !past && (
                <>
                  {isUnavailable ? (
                    <div className="flex items-center justify-center gap-1">
                      <XCircle className="h-3 w-3 text-white" />
                      <span className="text-[10px] md:text-xs text-white font-bold">
                        Complet
                      </span>
                    </div>
                  ) : (
                    <div className={`text-[10px] md:text-xs ${
                      isCheckIn || isCheckOut ? 'text-white/90' :
                      available <= 2 ? 'text-orange-600 font-semibold' :
                      'text-green-600'
                    }`}>
                      {available} dispo
                    </div>
                  )}
                </>
              )}
              
              {/* Badge Check-in */}
              {isCheckIn && (
                <div className="absolute top-1 right-1 text-[10px] font-bold text-white bg-white/20 px-1.5 py-0.5 rounded-full">
                  IN
                </div>
              )}
              
              {/* Badge Check-out */}
              {isCheckOut && (
                <div className="absolute top-1 right-1 text-[10px] font-bold text-white bg-white/20 px-1.5 py-0.5 rounded-full">
                  OUT
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

InteractiveCalendar.displayName = 'InteractiveCalendar';

export default InteractiveCalendar;
import { memo, useCallback, useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';

// ✅ FONCTION UTILITAIRE POUR ÉVITER LE DÉCALAGE DE FUSEAU HORAIRE
const parseLocalDate = (dateString) => {
  if (!dateString) return null;
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const formatDateToString = (date) => {
  if (!date) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const isSameDay = (date1, date2) => {
  if (!date1 || !date2) return false;
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
};

// Composant Calendrier Personnalisé
const CustomCalendar = memo(({ 
  selectedDate, 
  minDate, 
  onSelect, 
  onClose 
}) => {
  const [currentMonth, setCurrentMonth] = useState(() => {
    if (selectedDate) return parseLocalDate(selectedDate);
    if (minDate) return parseLocalDate(minDate);
    return new Date();
  });

  const daysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const firstDayOfMonth = (date) => {
    const day = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    return day === 0 ? 6 : day - 1; // Lundi = 0
  };

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  const handlePrevMonth = useCallback(() => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  }, [currentMonth]);

  const handleNextMonth = useCallback(() => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  }, [currentMonth]);

  const handleDateClick = useCallback((day) => {
    // ✅ CORRECTION : Créer la date en local, pas en UTC
    const selected = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const min = minDate ? parseLocalDate(minDate) : null;
    
    if (min) {
      // Comparer en ignorant les heures
      const selectedDay = new Date(selected.getFullYear(), selected.getMonth(), selected.getDate());
      const minDay = new Date(min.getFullYear(), min.getMonth(), min.getDate());
      
      if (selectedDay < minDay) return;
    }
    
    // ✅ Formater correctement la date
    onSelect(formatDateToString(selected));
    onClose();
  }, [currentMonth, minDate, onSelect, onClose]);

  const isDateDisabled = useCallback((day) => {
    if (!minDate) return false;
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const min = parseLocalDate(minDate);
    
    // Comparer uniquement les jours (ignorer les heures)
    const dateDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const minDay = new Date(min.getFullYear(), min.getMonth(), min.getDate());
    
    return dateDay < minDay;
  }, [minDate, currentMonth]);

  const isDateSelected = useCallback((day) => {
    if (!selectedDate) return false;
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const selected = parseLocalDate(selectedDate);
    return isSameDay(date, selected);
  }, [selectedDate, currentMonth]);

  const isToday = useCallback((day) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const today = new Date();
    return isSameDay(date, today);
  }, [currentMonth]);

  const renderDays = () => {
    const days = [];
    const totalDays = daysInMonth(currentMonth);
    const firstDay = firstDayOfMonth(currentMonth);

    // Jours vides avant le premier jour du mois
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-10"></div>);
    }

    // Jours du mois
    for (let day = 1; day <= totalDays; day++) {
      const disabled = isDateDisabled(day);
      const selected = isDateSelected(day);
      const today = isToday(day);

      days.push(
        <button
          key={day}
          type="button"
          onClick={() => !disabled && handleDateClick(day)}
          disabled={disabled}
          className={`
            h-10 rounded-xl font-semibold transition-all duration-200
            ${disabled 
              ? 'text-gray-600 cursor-not-allowed opacity-40' 
              : 'text-white hover:bg-white/10 hover:scale-105 cursor-pointer'
            }
            ${selected 
              ? 'bg-gradient-to-r from-blue-500 to-teal-500 shadow-lg shadow-blue-500/50 scale-105' 
              : ''
            }
            ${today && !selected 
              ? 'ring-2 ring-blue-400/50' 
              : ''
            }
          `}
        >
          {day}
        </button>
      );
    }

    return days;
  };

  return (
    <div className="absolute top-full left-0 mt-2 z-50 w-80 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-white/10 backdrop-blur-xl overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-teal-600 p-4 flex items-center justify-between">
        <button
          type="button"
          onClick={handlePrevMonth}
          className="p-2 hover:bg-white/20 rounded-lg transition-all duration-200"
        >
          <ChevronLeft className="h-5 w-5 text-white" />
        </button>
        
        <div className="text-white font-bold text-lg">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </div>
        
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-2 hover:bg-white/20 rounded-lg transition-all duration-200"
          >
            <ChevronRight className="h-5 w-5 text-white" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-all duration-200"
          >
            <X className="h-5 w-5 text-white" />
          </button>
        </div>
      </div>

      {/* Calendrier */}
      <div className="p-4">
        {/* Jours de la semaine */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayNames.map(day => (
            <div key={day} className="text-center text-blue-300 font-semibold text-sm py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Grille des jours */}
        <div className="grid grid-cols-7 gap-1">
          {renderDays()}
        </div>
      </div>

      {/* Footer avec légende */}
      <div className="px-4 pb-4 flex items-center justify-center gap-4 text-xs text-gray-400">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded ring-2 ring-blue-400/50"></div>
          <span>Aujourd'hui</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-gradient-to-r from-blue-500 to-teal-500"></div>
          <span>Sélectionné</span>
        </div>
      </div>
    </div>
  );
});

CustomCalendar.displayName = 'CustomCalendar';

// Composant DateInput Amélioré
const DateInput = memo(({ 
  label, 
  name, 
  value, 
  minDate, 
  iconColor,
  gradientFrom,
  gradientTo,
  onChange 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const handleContainerClick = useCallback(() => {
    setIsOpen(true);
  }, []);

  const handleDateSelect = useCallback((date) => {
    const event = {
      target: {
        name: name,
        value: date
      }
    };
    onChange(event);
  }, [onChange, name]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const formatDisplayValue = useCallback((dateValue) => {
    if (!dateValue) return '';
    const date = parseLocalDate(dateValue);
    if (!date) return '';
    
    return date.toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }, []);

  // Fermer le calendrier en cliquant à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="lg:col-span-3" ref={containerRef}>
      <label className="block text-sm font-semibold text-white/90 mb-3 flex items-center space-x-2">
        <Calendar className={`h-4 w-4 ${iconColor}`} />
        <span>{label}</span>
      </label>
      
      <div className="relative group">
        {/* Effet de gradient animé */}
        <div 
          className={`absolute -inset-0.5 bg-gradient-to-r ${gradientFrom} ${gradientTo} rounded-2xl opacity-0 group-hover:opacity-30 transition-all duration-500 blur`}
        ></div>
        
        {/* Container cliquable */}
        <div 
          className="relative cursor-pointer"
          onClick={handleContainerClick}
        >
          {/* Affichage de la date */}
          <div className={`w-full pl-12 pr-4 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl text-white transition-all duration-300 hover:bg-white/10 flex items-center ${isOpen ? 'ring-2 ring-white/20' : ''}`}>
            {value ? (
              <span className="text-white font-semibold text-base">
                {formatDisplayValue(value)}
              </span>
            ) : (
              <span className="text-white/60 text-base">
                {label === 'Arrivée' ? 'Choisir la date d\'arrivée' : 'Choisir la date de départ'}
              </span>
            )}
          </div>
          
          <Calendar className={`absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 ${iconColor} pointer-events-none z-10`} />
        </div>

        {/* Calendrier personnalisé */}
        {isOpen && (
          <CustomCalendar
            selectedDate={value}
            minDate={minDate}
            onSelect={handleDateSelect}
            onClose={handleClose}
          />
        )}
      </div>
    </div>
  );
});

DateInput.displayName = 'DateInput';
export default DateInput;
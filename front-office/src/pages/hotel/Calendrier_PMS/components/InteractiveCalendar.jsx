import { useState, useCallback, memo } from 'react';
import { ChevronLeft, ChevronRight, Info, XCircle, User } from 'lucide-react';

const WEEK_DAYS   = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

const LEGEND = [
  { cls: 'bg-emerald-500',                     label: 'Arrivée'     },
  { cls: 'bg-indigo-500',                      label: 'Départ'      },
  { cls: 'bg-indigo-100',                      label: 'Séjour'      },
  { cls: 'bg-red-300',                         label: 'Complet'     },
  { cls: 'bg-amber-100 ring-1 ring-amber-400', label: "Aujourd'hui" },
  { cls: 'bg-orange-100',                      label: '≤ 2 dispo.'  },
];

/**
 * 📅 InteractiveCalendar
 */
const InteractiveCalendar = memo(({
  // Données
  rooms = [],
  reservations = [],
  onDateRangeSelect,
  isLoading = false,
  // Navigation (contrôlée par le parent)
  currentDate,
  onPrevMonth,
  onNextMonth,
  onToday,
  // États remontés dans le parent pour survivre au changement de mois
  checkInDate,
  checkOutDate,
  isSelectingCheckOut,
  onCheckInChange,
  onCheckOutChange,
  onSelectingCheckOutChange,
}) => {
  // hoverDate reste local (aucun intérêt à le remonter)
  const [hoverDate, setHoverDate] = useState(null);

  // ── Génération des jours du mois ─────────────────────────────
  const calendarDays = (() => {
    const year           = currentDate.getFullYear();
    const month          = currentDate.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth    = new Date(year, month + 1, 0).getDate();
    const prevMonthLast  = new Date(year, month, 0).getDate();
    const days = [];

    for (let i = firstDayOfWeek - 1; i >= 0; i--)
      days.push({ date: new Date(year, month - 1, prevMonthLast - i), isCurrentMonth: false });
    for (let i = 1; i <= daysInMonth; i++)
      days.push({ date: new Date(year, month, i), isCurrentMonth: true });
    const rem = days.length % 7 === 0 ? 0 : 7 - (days.length % 7);
    for (let i = 1; i <= rem; i++)
      days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
    return days;
  })();

  // ── Helpers dates ─────────────────────────────────────────────
  const normalize = (d) => { const n = new Date(d); n.setHours(0, 0, 0, 0); return n; };
  const isPast    = (d) => normalize(d) < normalize(new Date());
  const isToday   = (d) => normalize(d).toDateString() === normalize(new Date()).toDateString();

  // ── Disponibilité ─────────────────────────────────────────────
  const getReservationsForDate = useCallback((date) => {
    if (!reservations?.length) return [];
    const d = normalize(date);
    return reservations.filter(res => {
      const s = normalize(res.date_arrivee);
      const e = normalize(res.date_depart);
      return d >= s && d < e;
    });
  }, [reservations]);

  const getRoomAvailability = useCallback((date) => {
    if (!rooms?.length) return 0;
    const occupied = new Set(getReservationsForDate(date).map(r => r.chambre_id)).size;
    return Math.max(0, rooms.length - occupied);
  }, [rooms, getReservationsForDate]);

  // ── Plage hover ───────────────────────────────────────────────
  const isInHoverRange = useCallback((date) => {
    if (!checkInDate || !isSelectingCheckOut || !hoverDate) return false;
    const d = normalize(date);
    const s = normalize(checkInDate);
    const h = normalize(hoverDate);
    return d > s && d < h;
  }, [checkInDate, isSelectingCheckOut, hoverDate]);

  // ── Vérifie disponibilité sur toute une plage ─────────────────
  const checkAvailabilityInRange = useCallback((start, end) => {
    const cur = normalize(start);
    const fin = normalize(end);
    while (cur < fin) {
      if (getRoomAvailability(cur) === 0) return false;
      cur.setDate(cur.getDate() + 1);
    }
    return true;
  }, [getRoomAvailability]);

  // ── Clic sur une date ─────────────────────────────────────────
  const handleDateClick = useCallback((day) => {
    if (!day.isCurrentMonth || isPast(day.date) || getRoomAvailability(day.date) === 0) return;
    const clicked = new Date(day.date);

    if (!checkInDate || (checkInDate && checkOutDate)) {
      // Nouveau check-in
      onCheckInChange(clicked);
      onCheckOutChange(null);
      onSelectingCheckOutChange(true);
    } else if (isSelectingCheckOut) {
      if (clicked <= checkInDate) {
        // Date antérieure → reset check-in
        onCheckInChange(clicked);
        onCheckOutChange(null);
        return;
      }
      if (!checkAvailabilityInRange(checkInDate, clicked)) {
        alert('⚠️ Certaines dates dans cette période ne sont pas disponibles. Veuillez sélectionner une autre période.');
        return;
      }
      onCheckOutChange(clicked);
      onSelectingCheckOutChange(false);
      const nights = Math.ceil((clicked - checkInDate) / 86400000);
      onDateRangeSelect({ checkIn: checkInDate, checkOut: clicked, nights });
    }
  }, [
    checkInDate, checkOutDate, isSelectingCheckOut,
    getRoomAvailability, checkAvailabilityInRange, onDateRangeSelect,
    onCheckInChange, onCheckOutChange, onSelectingCheckOutChange,
  ]);

  // ── Classe CSS d'une cellule ──────────────────────────────────
  const getCellClass = useCallback((day) => {
    const { date, isCurrentMonth } = day;
    const avail   = getRoomAvailability(date);
    const past    = isPast(date);
    const today   = isToday(date);
    const isCI    = checkInDate  && normalize(date).toDateString() === normalize(checkInDate).toDateString();
    const isCO    = checkOutDate && normalize(date).toDateString() === normalize(checkOutDate).toDateString();
    const inRange = checkInDate && checkOutDate && date > checkInDate && date < checkOutDate;
    const inHover = isInHoverRange(date);
    const full    = avail === 0 && isCurrentMonth && !past;

    let base = 'relative flex flex-col border-b border-r border-slate-100 transition-all duration-150 ';
    if (!isCurrentMonth) return base + 'bg-slate-50/40 cursor-default ';
    if (past)            return base + 'bg-slate-50 cursor-not-allowed opacity-50 ';
    if (full)            return base + 'bg-red-50 cursor-not-allowed ';
    if (isCI)            return base + 'bg-gradient-to-br from-emerald-500 to-emerald-600 cursor-pointer ';
    if (isCO)            return base + 'bg-gradient-to-br from-indigo-500 to-violet-600 cursor-pointer ';
    if (inRange)         return base + 'bg-indigo-50 cursor-pointer ';
    if (inHover)         return base + 'bg-indigo-50/60 cursor-pointer ';
    if (today)           return base + 'bg-amber-50 ring-2 ring-inset ring-amber-400 cursor-pointer ';
    if (avail <= 2)      return base + 'bg-orange-50 hover:bg-orange-100 cursor-pointer ';
    return base + 'bg-white hover:bg-indigo-50/30 cursor-pointer ';
  }, [getRoomAvailability, checkInDate, checkOutDate, isInHoverRange]);

  // ── Render ────────────────────────────────────────────────────
  // ⚠️  PAS de return anticipé pour isLoading → on utilise un overlay
  //     pour ne PAS démonter le composant et conserver checkInDate
  return (
    <div className="flex flex-col h-full relative">

      {/* ── Overlay chargement (sans démonter) ─────────────────── */}
      {isLoading && (
        <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center rounded-2xl">
          <div className="animate-spin h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full mb-3" />
          <p className="text-slate-500 text-sm font-semibold">Chargement des disponibilités...</p>
          {checkInDate && (
            <p className="text-indigo-500 text-xs mt-1 font-medium">
              ✓ Check-in conservé : {checkInDate.toLocaleDateString('fr-FR')}
            </p>
          )}
        </div>
      )}

      {/* ── Header mois ────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-6 py-3 bg-gradient-to-r from-indigo-600 to-violet-700 rounded-t-2xl flex-none">
        <button
          onClick={onPrevMonth}
          className="p-2 hover:bg-white/20 rounded-xl text-white transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="text-center">
          <h3 className="text-xl font-bold text-white tracking-wide">
            {MONTH_NAMES[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          {isSelectingCheckOut && checkInDate && (
            <p className="text-indigo-200 text-xs mt-0.5 animate-pulse">
              Check-in : {checkInDate.toLocaleDateString('fr-FR')} — Choisissez le départ →
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToday}
            className="text-xs px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-lg font-semibold transition-colors"
          >
            Aujourd'hui
          </button>
          <button
            onClick={onNextMonth}
            className="p-2 hover:bg-white/20 rounded-xl text-white transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* ── Info bar check-out en cours ────────────────────────── */}
      {isSelectingCheckOut && checkInDate && (
        <div className="bg-amber-50 border-b-2 border-amber-200 px-5 py-2 flex items-center gap-2 flex-none">
          <Info className="h-4 w-4 text-amber-600 flex-shrink-0" />
          <p className="text-amber-800 font-semibold text-sm">
            Check-in : <strong>{checkInDate.toLocaleDateString('fr-FR')}</strong>
            {' '}— Cliquez maintenant sur la date de départ
          </p>
          {/* Bouton annuler la sélection en cours */}
          <button
            onClick={() => {
              onCheckInChange(null);
              onCheckOutChange(null);
              onSelectingCheckOutChange(false);
            }}
            className="ml-auto text-xs text-amber-600 hover:text-amber-800 underline font-medium"
          >
            Annuler
          </button>
        </div>
      )}

      {/* ── Légende ────────────────────────────────────────────── */}
      <div className="flex items-center gap-4 px-5 py-2 bg-slate-50 border-b border-slate-100 flex-wrap flex-none">
        {LEGEND.map(l => (
          <div key={l.label} className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
            <div className={`w-3 h-3 rounded flex-none ${l.cls}`} />
            {l.label}
          </div>
        ))}
      </div>

      {/* ── Jours de la semaine ─────────────────────────────────── */}
      <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-100 flex-none">
        {WEEK_DAYS.map(d => (
          <div key={d} className="py-2 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            {d}
          </div>
        ))}
      </div>

      {/* ── Grille des jours ────────────────────────────────────── */}
      <div className="grid grid-cols-7 flex-1 overflow-hidden" style={{ gridAutoRows: '1fr' }}>
        {calendarDays.map((day, i) => {
          const dayRes  = getReservationsForDate(day.date);
          const avail   = getRoomAvailability(day.date);
          const past    = isPast(day.date);
          const today   = isToday(day.date);
          const isCI    = checkInDate  && normalize(day.date).toDateString() === normalize(checkInDate).toDateString();
          const isCO    = checkOutDate && normalize(day.date).toDateString() === normalize(checkOutDate).toDateString();
          const inRange = checkInDate && checkOutDate && day.date > checkInDate && day.date < checkOutDate;
          const full    = avail === 0 && day.isCurrentMonth && !past;

          return (
            <div
              key={i}
              onClick={() => handleDateClick(day)}
              onMouseEnter={() => isSelectingCheckOut && setHoverDate(day.date)}
              onMouseLeave={() => setHoverDate(null)}
              className={getCellClass(day)}
            >
              {/* Numéro + badge dispo */}
              <div className="flex items-start justify-between px-2 pt-1.5 pb-0.5">
                <span className={`
                  text-sm font-bold leading-none
                  ${isCI || isCO               ? 'text-white'     :
                    !day.isCurrentMonth || past ? 'text-slate-300' :
                    today                       ? 'text-amber-700' : 'text-slate-700'}
                `}>
                  {day.date.getDate()} 
                </span>

                {day.isCurrentMonth && !past && !full && (
                  <span className={`
                    text-[9px] px-1 py-0.5 rounded-full font-semibold leading-none
                    ${isCI || isCO
                      ? 'bg-white/30 text-white'
                      : avail <= 2
                      ? 'bg-orange-200 text-orange-700'
                      : 'bg-emerald-100 text-emerald-700'}
                  `}>
                    {avail} {avail <= 1 ? 'disponible' : 'disponibles'}
                  </span>
                )}
              </div>

              {/* Complet */}
              {full && (
                <div className="flex items-center gap-1 px-2 mt-0.5 text-red-400">
                  <XCircle className="h-3 w-3 flex-shrink-0" />
                  <span className="text-[9px] font-semibold">Complet</span>
                </div>
              )}

              {/* Liste clients 
              <div className="flex flex-col gap-0.5 px-1.5 pb-1 overflow-hidden flex-1">
                {day.isCurrentMonth && dayRes.slice(0, 3).map((res, ri) => (
                  <div
                    key={ri}
                    title={`${res.client_nom} — Chambre ${res.chambre_numero}`}
                    className={`
                      flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] truncate border-l-2 font-medium
                      ${isCI || isCO
                        ? 'bg-white/20 border-white text-white'
                        : inRange
                        ? 'bg-indigo-100 border-indigo-500 text-indigo-800'
                        : 'bg-blue-50 border-blue-400 text-blue-800'}
                    `}
                  >
                    <User className="h-2.5 w-2.5 flex-shrink-0" />
                    <span className="truncate">{res.client_nom}</span>
                  </div>
                ))}
                {day.isCurrentMonth && dayRes.length > 3 && (
                  <span className="text-[9px] text-slate-400 px-1">+{dayRes.length - 3} autres</span>
                )}
              </div>*/}

              {/* Badges ARRIVÉE / DÉPART */}
              {isCI && (
                <div className="absolute bottom-1 right-1 bg-emerald-700 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">
                  ARRIVÉE
                </div>
              )}
              {isCO && (
                <div className="absolute bottom-1 right-1 bg-indigo-700 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">
                  DÉPART
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

InteractiveCalendar.displayName = 'InteractiveCalendar';
export default InteractiveCalendar;
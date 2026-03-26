import { useState, useEffect, useRef, memo } from 'react';
import { Bed, Users, Home, Star, CheckCircle, Search, X } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_STORAGE_URL;

// Hauteurs fixes pour le calcul adaptatif
const CARD_HEIGHT = 120; // px par carte
const GAP         = 10;  // px entre cartes
const HEADER_H    = 40;  // px pour le titre
const NAV_H       = 68;  // px pour les 2 boutons nav

/**
 * 🏨 RoomTypeSelector — Carousel vertical adaptatif
 * - Calcule automatiquement le nombre de cartes visibles selon la hauteur disponible
 * - Navigation circulaire (goUp/goDown sélectionnent ET font défiler)
 * - Dots cliquables pour accès direct
 */
const RoomTypeSelector = memo(({ roomTypes = [], selectedType, onSelectType }) => {
  const containerRef              = useRef(null);
  const [startIndex, setStartIndex]     = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [searchQuery, setSearchQuery] = useState('');

  // ── Calcul adaptatif via ResizeObserver ──────────────────────
  useEffect(() => {
    const measure = () => {
      if (!containerRef.current) return;
      const totalH   = containerRef.current.clientHeight;
      const hasNav   = roomTypes.length > 1;
      const space    = totalH - HEADER_H - (hasNav ? NAV_H : 0);
      const count    = Math.max(1, Math.floor((space + GAP) / (CARD_HEIGHT + GAP)));
      setVisibleCount(count);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [roomTypes.length]);

  // ── Garde le type sélectionné toujours visible ───────────────
  useEffect(() => {
    if (!selectedType) return;
    const idx = roomTypes.findIndex(t => t.name === selectedType);
    if (idx === -1) return;
    setStartIndex(prev => {
      if (idx < prev) return idx;
      if (idx >= prev + visibleCount) return idx - visibleCount + 1;
      return prev;
    });
  }, [selectedType, visibleCount, roomTypes]);

  // ── Helpers ──────────────────────────────────────────────────
  const getIcon = (name) => {
    const map = { 'Single Room': Bed, 'Double Room': Users, 'Triple Room': Home, 'Twin Room': Star };
    const Icon = map[name] || Bed;
    return <Icon className="h-5 w-5" />;
  };

  const getImageUrl = (image) => {
    if (!image) return null;
    return `${API_BASE_URL}${image.startsWith('/') ? '' : '/'}${image}`;
  };

  // ── Navigation circulaire ────────────────────────────────────
  // goUp  : sélectionne le type PRÉCÉDENT (wraps autour)
  // goDown : sélectionne le type SUIVANT  (wraps autour)
  const goUp = () => {
    const currentIdx = roomTypes.findIndex(t => t.name === selectedType);
    const prevIdx    = currentIdx <= 0 ? roomTypes.length - 1 : currentIdx - 1;
    onSelectType(roomTypes[prevIdx].name);
    setStartIndex(prev => {
      if (prevIdx < prev) return prevIdx;
      if (prevIdx >= prev + visibleCount) return prevIdx - visibleCount + 1;
      return prev;
    });
  };

  const goDown = () => {
    const currentIdx = roomTypes.findIndex(t => t.name === selectedType);
    const nextIdx    = currentIdx >= roomTypes.length - 1 ? 0 : currentIdx + 1;
    onSelectType(roomTypes[nextIdx].name);
    setStartIndex(prev => {
      if (nextIdx < prev) return nextIdx;
      if (nextIdx >= prev + visibleCount) return nextIdx - visibleCount + 1;
      return prev;
    });
  };

  const jumpToIndex = (i) => {
    const clamped = Math.min(i, Math.max(0, roomTypes.length - visibleCount));
    setStartIndex(clamped);
  };

  // ── Loader ───────────────────────────────────────────────────
  if (!roomTypes || roomTypes.length === 0) {
    return (
      <div className="flex flex-col h-full items-center justify-center gap-3">
        <div className="animate-spin h-8 w-8 border-[3px] border-indigo-600 border-t-transparent rounded-full" />
        <p className="text-xs text-slate-400">Chargement...</p>
      </div>
    );
  }
  const scrollbarHideStyle = `
            .room-scroll::-webkit-scrollbar { display: none; }
          `;

  const filteredTypes = searchQuery.trim()
  ? roomTypes.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()))
  : roomTypes;

  const needsCarousel = filteredTypes.length > visibleCount;
  //const visible = filteredTypes.slice(0, visibleCount);
  // ── Render ───────────────────────────────────────────────────
  return (
    <aside ref={containerRef} className="flex flex-col h-full px-2">
      <style>{scrollbarHideStyle}</style>
      {/* Titre */}
      <div className="flex items-baseline gap-2 px-1 mb-2 flex-none" style={{ height: HEADER_H }}>
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 leading-none">
          Types de chambre
        </h2>
        {needsCarousel && (
          <span className="text-[10px] text-slate-300">
            {filteredTypes.length}/{roomTypes.length}
          </span>
        )}
      </div>

      {/* Barre de recherche */}
      <div className="relative flex-none mb-3">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => { setSearchQuery(e.target.value); setStartIndex(0); }}
          placeholder="Rechercher..."
          className="w-full pl-7 pr-7 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200 placeholder-slate-300 transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => { setSearchQuery(''); setStartIndex(0); }}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Message aucun résultat */}
      {filteredTypes.length === 0 && (
        <div className="flex flex-col items-center justify-center flex-1 gap-2 text-slate-300">
          <Search className="h-8 w-8 opacity-30" />
          <p className="text-xs">Aucun type trouvé</p>
        </div>
      )}

      {/* Cartes — scrollables à la souris, sans boutons */}
      <div
        className="flex flex-col overflow-y-auto flex-1 pr-1 scroll-smooth room-scroll"
        style={{
          gap: GAP,
          scrollbarWidth: 'none',        // Firefox : cache la scrollbar
          msOverflowStyle: 'none',       // IE : cache la scrollbar
          cursor: 'grab',
          maxHeight: visibleCount * (CARD_HEIGHT + GAP) - GAP,
        }}
        onMouseDown={(e) => {
          const el = e.currentTarget;
          el.style.cursor = 'grabbing';
          el.style.userSelect = 'none';
          const startY    = e.clientY;
          const startTop  = el.scrollTop;

          const onMove = (ev) => {
            el.scrollTop = startTop - (ev.clientY - startY);
          };
          const onUp = () => {
            el.style.cursor = 'grab';
            el.style.userSelect = '';
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        }}
      >
        {filteredTypes.map((type) => {
          const isSelected  = selectedType === type.name;
          const pct         = Math.round(Math.min((type.available / type.count) * 100, 100));
          const statusColor = type.available === 0 ? '#ef4444' : pct <= 30 ? '#f59e0b' : '#22c55e';
          const imageUrl    = getImageUrl(type.image);
          
          return (
            <button
              key={type.name}
              onClick={() => onSelectType(type.name)}
              style={{ height: CARD_HEIGHT, flexShrink: 0 }}
              className={`
                relative w-full text-left rounded-2xl px-3 py-2.5 border-2 transition-all duration-300
                ${isSelected
                  ? 'bg-gradient-to-br from-indigo-600 to-violet-700 border-transparent shadow-xl shadow-indigo-200 scale-[1.02]'
                  : 'bg-white border-slate-100 hover:border-indigo-200 hover:shadow-md'}
              `}
            >
              {isSelected && (
                <span className="absolute -top-2 -right-2 bg-emerald-500 text-white rounded-full p-1 shadow-lg z-10">
                  <CheckCircle className="h-3.5 w-3.5" />
                </span>
              )}

              <div className="flex items-center gap-2 mb-2 mt-1">
                <div className={`p-1.5 rounded-xl flex-none ${isSelected ? 'bg-white/20' : 'bg-indigo-50'}`}>
                  <span className={isSelected ? 'text-white' : 'text-indigo-600'}>
                    {imageUrl
                      ? <img src={imageUrl} alt={type.name} className="h-5 w-5 object-contain" />
                      : getIcon(type.name)
                    }
                  </span>
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-bold leading-tight truncate ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                    {type.name}
                  </p>
                  <p className={`text-[11px] ${isSelected ? 'text-white/70' : 'text-slate-500'}`}>
                    {type.price} MAD/nuit
                  </p>
                </div>
              </div>

              <div className={`h-1.5 rounded-full overflow-hidden mb-1 ${isSelected ? 'bg-white/20' : 'bg-slate-100'}`}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: isSelected ? 'white' : statusColor }}
                />
              </div>
              <div className={`flex justify-between text-[10px] font-medium ${isSelected ? 'text-white/70' : 'text-slate-400'}`}>
                <span>{type.available}/{type.count} dispo.</span>
                <span style={{ color: isSelected ? 'white' : statusColor }}>
                  {type.available === 0 ? 'COMPLET' : `${pct}%`}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
});

RoomTypeSelector.displayName = 'RoomTypeSelector';
export default RoomTypeSelector;
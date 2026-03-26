import { memo, useState, useCallback, useRef, useEffect } from 'react';
import { Users, Plus, Minus, ChevronDown } from 'lucide-react';

const TravelersSelector = memo(({ searchParams, handleInputChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectorRef = useRef(null);

  // Fermer le dropdown quand on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectorRef.current && !selectorRef.current.contains(event.target)) {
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

  const handleIncrement = useCallback((type) => {
    const currentValue = searchParams[type];
    const max = type === 'adults' ? 10 : 5;
    
    if (currentValue < max) {
      handleInputChange({
        target: {
          name: type,
          value: currentValue + 1
        }
      });
    }
  }, [searchParams, handleInputChange]);

  const handleDecrement = useCallback((type) => {
    const currentValue = searchParams[type];
    const min = type === 'adults' ? 1 : 0;
    
    if (currentValue > min) {
      handleInputChange({
        target: {
          name: type,
          value: currentValue - 1
        }
      });
    }
  }, [searchParams, handleInputChange]);

  const toggleDropdown = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  const totalTravelers = searchParams.adults + searchParams.children;
  const displayText = totalTravelers === 1 
    ? '1 voyageur' 
    : `${totalTravelers} voyageurs`;

  return (
    <div className="lg:col-span-3">
      <label className="block text-sm font-semibold text-white/90 mb-3 flex items-center space-x-2">
        <Users className="h-4 w-4 text-purple-300" />
        <span>Voyageurs</span>
      </label>
      
      <div className="relative group" ref={selectorRef}>
        <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-300 blur"></div>
        
        {/* Champ d'affichage principal */}
        <div 
          className="relative w-full pl-12 pr-10 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl text-white cursor-pointer transition-all duration-200 hover:bg-white/10"
          onClick={toggleDropdown}
        >
          <Users className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-purple-300" />
          
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold">{displayText}</span>
            <ChevronDown className={`h-4 w-4 text-white/60 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`} />
          </div>
        </div>

        {/* Dropdown style Booking.com */}
        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-gray-900/95 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl z-50 p-6 animate-fade-in">
            <div className="space-y-6">
              {/* Adultes */}
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="text-white font-semibold text-base">Adultes</div>
                  <div className="text-sm text-white/60 mt-1">Âge 18+</div>
                </div>
                <div className="flex items-center space-x-4">
                  <button
                    type="button"
                    onClick={() => handleDecrement('adults')}
                    disabled={searchParams.adults <= 1}
                    className="w-10 h-10 rounded-full border-2 border-white/30 flex items-center justify-center text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-all duration-200 hover:border-white/50 active:scale-95"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  
                  <span className="text-white font-bold text-xl min-w-[3rem] text-center">
                    {searchParams.adults}
                  </span>
                  
                  <button
                    type="button"
                    onClick={() => handleIncrement('adults')}
                    disabled={searchParams.adults >= 10}
                    className="w-10 h-10 rounded-full border-2 border-white/30 flex items-center justify-center text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-all duration-200 hover:border-white/50 active:scale-95"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Enfants */}
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="text-white font-semibold text-base">Enfants</div>
                  <div className="text-sm text-white/60 mt-1">Âge 0-17 ans</div>
                </div>
                <div className="flex items-center space-x-4">
                  <button
                    type="button"
                    onClick={() => handleDecrement('children')}
                    disabled={searchParams.children <= 0}
                    className="w-10 h-10 rounded-full border-2 border-white/30 flex items-center justify-center text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-all duration-200 hover:border-white/50 active:scale-95"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  
                  <span className="text-white font-bold text-xl min-w-[3rem] text-center">
                    {searchParams.children}
                  </span>
                  
                  <button
                    type="button"
                    onClick={() => handleIncrement('children')}
                    disabled={searchParams.children >= 5}
                    className="w-10 h-10 rounded-full border-2 border-white/30 flex items-center justify-center text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-all duration-200 hover:border-white/50 active:scale-95"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Résumé et bouton de fermeture */}
              <div className="pt-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <div className="text-white/70 text-sm">
                    Total: <span className="font-bold text-white">{totalTravelers} voyageur{totalTravelers > 1 ? 's' : ''}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-xl font-semibold text-sm hover:from-purple-600 hover:to-pink-600 transition-all duration-200 active:scale-95"
                  >
                    Terminé
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

TravelersSelector.displayName = 'TravelersSelector';

export default TravelersSelector;
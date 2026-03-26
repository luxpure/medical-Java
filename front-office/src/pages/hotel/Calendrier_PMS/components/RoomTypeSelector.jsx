import { Bed, Users, Home, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, memo, useRef } from 'react';


const API_BASE_URL = import.meta.env.VITE_STORAGE_URL ;
/**
 * 🏨 Sélecteur de type de chambre avec carousel
 */
const RoomTypeSelector = memo(({ roomTypes = [], onSelectType, selectedType }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef(null);

  const getIcon = (type) => {
    const icons = {
      'Single Room': Bed,
      'Double Room': Users,
      'Triple Room': Home,
      'Twin Room': Star
    };
    const Icon = icons[type] || Bed;
    return <Icon className="h-6 w-6 md:h-8 md:w-8" />;
  };

  const handlePrev = () => {
    const newIndex = Math.max(0, currentIndex - 1);
    setCurrentIndex(newIndex);
    scrollToIndex(newIndex);
  };

  const handleNext = () => {
    const maxIndex = roomTypes.length - 1;
    const newIndex = Math.min(maxIndex, currentIndex + 1);
    setCurrentIndex(newIndex);
    scrollToIndex(newIndex);
  };

  const scrollToIndex = (index) => {
    const container = scrollRef.current;
    if (!container) return;
    
    const cardWidth = container.offsetWidth / getVisibleCards();
    container.scrollTo({
      left: cardWidth * index,
      behavior: 'smooth'
    });
  };

  const getVisibleCards = () => {
    if (typeof window === 'undefined') return 1;
    if (window.innerWidth >= 1024) return 4; // lg
    if (window.innerWidth >= 768) return 2;  // md
    return 1; // mobile
  };

  if (!roomTypes || roomTypes.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-8 mb-6 text-center">
        <div className="animate-spin h-8 w-8 border-3 border-blue-600 border-t-transparent rounded-full mx-auto mb-3"></div>
        <p className="text-gray-500">Chargement des types de chambres...</p>
      </div>
    );
  }

  const showNavigation = roomTypes.length > getVisibleCards();
  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-200 p-4 md:p-8 mb-4 md:mb-4 shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">
            Choisissez votre type de chambre
          </h2>
          <p className="text-gray-600 text-sm md:text-base">
            {roomTypes.length} type{roomTypes.length > 1 ? 's' : ''} disponible{roomTypes.length > 1 ? 's' : ''} 
          </p>
        </div>

        {/* Navigation Desktop */}
        {showNavigation && (
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="p-2 rounded-xl bg-white border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              aria-label="Précédent"
            >
              <ChevronLeft className="h-5 w-5 text-gray-700" />
            </button>
            <button
              onClick={handleNext}
              disabled={currentIndex >= roomTypes.length - getVisibleCards()}
              className="p-2 rounded-xl bg-white border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              aria-label="Suivant"
            >
              <ChevronRight className="h-5 w-5 text-gray-700" />
            </button>
          </div>
        )}
      </div>

      {/* Carousel Container */}
      <div className="relative">
        {/* Cards Container */}
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide py-4 px-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {roomTypes.map((type) => {
            const isSelected = selectedType === type.name;
            const availabilityPercent = Math.min((type.available / type.count) * 100, 100);
            const image_url=`${API_BASE_URL}${type.image.startsWith('/') ? '' : '/'}${type.image}`;
            return (
              <div
                key={type.name}
                className="flex-none w-full md:w-[calc(50%-8px)] lg:w-[calc(25%-12px)] snap-start "
              >
                <button
                  onClick={() => onSelectType(type.name)}
                  className={`
                    relative w-full p-4 md:p-5 rounded-2xl transition-all duration-300
                    ${isSelected 
                      ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-2xl scale-[1.01] ring-blue-200' 
                      : 'bg-white hover:shadow-xl hover:scale-[1.01] border-2 border-gray-200 hover:border-blue-300'
                    }
                  `}
                >
                  {/* Badge sélection */}
                  {isSelected && (
                    <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-2 shadow-lg">
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}

                  {/* Icon & Title */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-1  ${isSelected ? 'bg-white/20' : 'bg-blue-50'}`}>
                      <div className={isSelected ? 'text-white' : 'text-blue-600'}>
                        {type.image ? (
                          <img src={image_url} alt={type.name} className="h-10 w-10 object-contain" />
                        ) : (
                          getIcon(type.name)
                        )}
                      </div>
                    </div>
                    <h3 className={`text-base md:text-lg font-bold text-left ${isSelected ? 'text-white' : 'text-gray-900'}`}>
                      {type.name}
                    </h3>
                  </div>

                  {/* Stats */}
                  <div className="space-y-3">
                    <div className={`flex items-center justify-between text-sm ${isSelected ? 'text-white/90' : 'text-gray-600'}`}>
                      <span className="flex items-center gap-1">
                        <Home className="h-4 w-4" />
                        {type.count} {type.count > 1 ? 'chambres' : 'chambre'}
                      </span>
                      <span className="font-bold text-base">{type.price} MAD</span>
                    </div>

                    {/* Progress Bar */}
                    <div>
                      <div className={`h-2 rounded-full overflow-hidden ${isSelected ? 'bg-white/20' : 'bg-gray-200'}`}>
                        <div 
                          className={`h-full transition-all duration-500 ${
                            isSelected ? 'bg-white' : 
                            availabilityPercent > 50 ? 'bg-green-500' :
                            availabilityPercent > 20 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${availabilityPercent}%` }}
                        />
                      </div>
                      <div className={`flex items-center justify-between mt-2 text-xs ${isSelected ? 'text-white/80' : 'text-gray-500'}`}>
                        <span>{type.available} disponibles aujourd'hui</span>
                        <span>{Math.round(availabilityPercent)}%</span>
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Navigation Mobile (Dots) */}
        {showNavigation && (
          <div className="flex md:hidden justify-center gap-2 mt-4">
            {roomTypes.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentIndex(index);
                  scrollToIndex(index);
                }}
                className={`h-2 rounded-full transition-all ${
                  index === currentIndex 
                    ? 'w-8 bg-blue-600' 
                    : 'w-2 bg-gray-300'
                }`}
                aria-label={`Aller à la slide ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Hide scrollbar */}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
});

RoomTypeSelector.displayName = 'RoomTypeSelector';

export default RoomTypeSelector;
import { memo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

const GalleryImageSection = memo(({ images, hotelName, startIndex = 0, isModal = false, onClose }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(startIndex);
  
  if (!images?.length) return null;

  const nextImage = () => setCurrentImageIndex((prev) => 
    prev === images.length - 1 ? 0 : prev + 1
  );

  const prevImage = () => setCurrentImageIndex((prev) => 
    prev === 0 ? images.length - 1 : prev - 1
  );

  const containerClass = isModal 
    ? "relative w-full max-w-5xl aspect-video overflow-hidden rounded-xl"
    : "relative w-full h-[400px] sm:h-[500px] lg:h-[600px] overflow-hidden group";

  const imageClass = isModal
    ? "w-full h-full object-contain"
    : "w-full h-full object-cover transition-transform duration-700 group-hover:scale-105";

  return (
    <div className={containerClass}>
      {/* Close button pour modal */}
      {isModal && onClose && (
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-white hover:text-gray-300 z-50"
        >
          <X className="h-10 w-10" />
        </button>
      )}

      {/* Image */}
      <img
        src={images[currentImageIndex].url}
        alt={`${hotelName} - ${currentImageIndex + 1}`}
        className={imageClass}
      />

      {/* Overlay gradient (seulement si pas modal) */}
      {!isModal && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
      )}

      {/* Navigation */}
      {images.length > 1 && (
        <>
          <button
            onClick={prevImage}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-xl hover:bg-white hover:scale-110 transition-all duration-300 z-10"
          >
            <ChevronLeft className="h-6 w-6 text-gray-900" />
          </button>
          <button
            onClick={nextImage}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-xl hover:bg-white hover:scale-110 transition-all duration-300 z-10"
          >
            <ChevronRight className="h-6 w-6 text-gray-900" />
          </button>
        </>
      )}

      {/* Indicateurs */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentImageIndex(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentImageIndex ? 'w-8 bg-white' : 'w-2 bg-white/50'
            }`}
          />
        ))}
      </div>

      {/* Badge nombre */}
      <div className="absolute top-6 right-6 bg-black/50 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-semibold z-10">
        {currentImageIndex + 1} / {images.length}
      </div>
    </div>
  );
});

export default GalleryImageSection;
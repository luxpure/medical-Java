// src/components/hotel/RoomGallery.jsx
import React, { useState, useCallback } from 'react';
import { Expand, ChevronLeft, ChevronRight, X } from 'lucide-react';

// Composant Carousel d'images
const RoomImageCarousel = React.memo(({ images, typeChambre, onGalleryOpen }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadedImages, setLoadedImages] = useState(new Set());

  const displayedImages = images?.slice(0, 5) || [];
  const hasMultipleImages = displayedImages.length > 1;

  const handleImageLoad = useCallback((index) => {
    setLoadedImages(prev => new Set(prev).add(index));
  }, []);

  const goToNext = useCallback((e) => {
    e?.stopPropagation();
    setCurrentIndex(prev => (prev + 1) % displayedImages.length);
  }, [displayedImages.length]);

  const goToPrev = useCallback((e) => {
    e?.stopPropagation();
    setCurrentIndex(prev => (prev - 1 + displayedImages.length) % displayedImages.length);
  }, [displayedImages.length]);

  const selectImage = useCallback((index, e) => {
    e?.stopPropagation();
    setCurrentIndex(index);
  }, []);

  const handleContainerClick = useCallback((e) => {
    if (e.target === e.currentTarget) {
      onGalleryOpen();
    }
  }, [onGalleryOpen]);

  if (!images || images.length === 0) {
    return (
      <div className="w-full h-48 md:h-full bg-gradient-to-br from-gray-100 to-gray-200 rounded-l-xl flex items-center justify-center">
        <span className="text-gray-400 text-sm">Aucune photo</span>
      </div>
    );
  }

  return (
    <div className="relative group w-full h-48 md:h-full">
      <div 
        className="w-full h-full bg-gray-100 rounded-l-xl overflow-hidden shadow-sm cursor-pointer"
        onClick={handleContainerClick}
      >
        <img
          src={`${import.meta.env.VITE_STORAGE_URL}/${displayedImages[currentIndex]}`}
          alt={`${typeChambre} - Image ${currentIndex + 1}`}
          className={`w-full h-full object-cover transition-all duration-500 ${
            loadedImages.has(currentIndex) ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => handleImageLoad(currentIndex)}
          loading="lazy"
        />
        
        {!loadedImages.has(currentIndex) && (
          <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
            <div className="text-center">
              <div className="w-6 h-6 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <span className="text-gray-500 text-xs">Chargement...</span>
            </div>
          </div>
        )}
      </div>

      {/* Navigation entre images */}
      {hasMultipleImages && (
        <>
          <button
            onClick={goToPrev}
            className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 z-10"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          
          <button
            onClick={goToNext}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 z-10"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Indicateurs */}
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1 z-10">
            {displayedImages.map((_, index) => (
              <button
                key={index}
                onClick={(e) => selectImage(index, e)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentIndex 
                    ? 'bg-white scale-125' 
                    : 'bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}

      {/* Badge galerie */}
      {images.length > 5 && (
        <div className="absolute top-2 right-2 bg-black/80 text-white px-2 py-1 rounded-full text-xs font-medium backdrop-blur-sm z-10">
          +{images.length - 5}
        </div>
      )}

      {/* Overlay au hover */}
      <div 
        className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 rounded-l-xl flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer"
        onClick={onGalleryOpen}
      >
        <div className="bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
          <Expand className="h-4 w-4 text-gray-700" />
        </div>
      </div>
    </div>
  );
});

// Composant Gallery Modal
const RoomGalleryModal = React.memo(({ images, typeChambre, isOpen, onClose }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  const goToNext = useCallback(() => {
    setCurrentImageIndex(prev => (prev + 1) % images.length);
    setImageError(false);
  }, [images.length]);

  const goToPrev = useCallback(() => {
    setCurrentImageIndex(prev => (prev - 1 + images.length) % images.length);
    setImageError(false);
  }, [images.length]);

  const selectImage = useCallback((index) => {
    setCurrentImageIndex(index);
    setImageError(false);
  }, []);

  const handleOverlayClick = useCallback((e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goToNext();
      if (e.key === 'ArrowLeft') goToPrev();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, goToNext, goToPrev]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/95 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={handleOverlayClick}
    >
      <div className="relative max-w-6xl max-h-full w-full">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 text-white bg-black/50 hover:bg-black/70 p-2 rounded-full transition-colors duration-200"
        >
          <X className="h-6 w-6" />
        </button>

        {images.length > 1 && (
          <>
            <button
              onClick={goToPrev}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 text-white bg-black/50 hover:bg-black/70 p-3 rounded-full transition-colors duration-200"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={goToNext}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 text-white bg-black/50 hover:bg-black/70 p-3 rounded-full transition-colors duration-200"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}

        <div className="flex flex-col items-center">
          {!imageError ? (
            <img
              src={`${import.meta.env.VITE_STORAGE_URL}/${images[currentImageIndex]}`}
              alt={`${typeChambre} - Image ${currentImageIndex + 1}`}
              className="max-w-full max-h-[70vh] object-contain rounded-lg"
              onError={() => setImageError(true)}
              loading="eager"
            />
          ) : (
            <div className="max-w-full max-h-[70vh] flex items-center justify-center bg-gray-800 rounded-lg">
              <span className="text-white">Erreur de chargement</span>
            </div>
          )}
          
          <div className="text-white mt-4 text-sm">
            {currentImageIndex + 1} / {images.length}
          </div>
        </div>

        {images.length > 1 && (
          <div className="flex justify-center gap-2 mt-4 overflow-x-auto max-w-full px-4 py-2">
            {images.map((image, index) => (
              <button
                key={index}
                onClick={() => selectImage(index)}
                className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                  index === currentImageIndex 
                    ? 'border-white scale-110' 
                    : 'border-white/30 hover:border-white/50'
                }`}
              >
                <img
                  src={`${import.meta.env.VITE_STORAGE_URL}/${image}`}
                  alt={`Miniature ${index + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

// Composant principal Image Section
const RoomGallery = React.memo(({ images, typeChambre }) => {
  const [showGallery, setShowGallery] = useState(false);

  const openGallery = useCallback(() => {
    setShowGallery(true);
  }, []);

  const closeGallery = useCallback(() => {
    setShowGallery(false);
  }, []);

  return (
    <>
      <div className="w-full h-full">
        <RoomImageCarousel 
          images={images}
          typeChambre={typeChambre}
          onGalleryOpen={openGallery}
        />
      </div>

      <RoomGalleryModal
        images={images || []}
        typeChambre={typeChambre}
        isOpen={showGallery}
        onClose={closeGallery}
      />
    </>
  );
});

export default RoomGallery;
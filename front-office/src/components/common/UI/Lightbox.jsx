// components/common/UI/Lightbox.jsx
import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

const Lightbox = ({
  isOpen,
  onClose,
  images = [],
  currentIndex = 0,
  onNavigate,
  imageAlt = "Image"
}) => {

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (!isOpen) return;

    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowLeft') onNavigate('prev');
    if (e.key === 'ArrowRight') onNavigate('next');
  };

  // ✅ GESTION CORRECTE DU SCROLL
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);

    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // 👉 L’UI seulement est conditionnelle
  if (!isOpen || !images.length) return null;

  const currentImage = images[currentIndex];

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
      onClick={handleOverlayClick}
    >
      {/* Fermer */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white p-2 rounded-full hover:bg-white/20 z-10"
      >
        <X className="h-8 w-8" />
      </button>

      {/* Précédent */}
      {images.length > 1 && (
        <button
          onClick={() => onNavigate('prev')}
          className="absolute left-4 text-white p-3 rounded-full hover:bg-white/20 z-10"
        >
          <ChevronLeft className="h-8 w-8" />
        </button>
      )}

      {/* Suivant */}
      {images.length > 1 && (
        <button
          onClick={() => onNavigate('next')}
          className="absolute right-4 text-white p-3 rounded-full hover:bg-white/20 z-10"
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      )}

      {/* Image */}
      <div className="max-w-4xl w-full max-h-full flex items-center justify-center">
        <img
          src={currentImage?.url}
          alt={imageAlt}
          className="max-w-full max-h-full object-contain rounded-lg"
        />
      </div>

      {/* Indicateur */}
      {images.length > 1 && (
        <div className="absolute bottom-4 text-white">
          {currentIndex + 1} / {images.length}
        </div>
      )}
    </div>
  );
};

export default Lightbox;

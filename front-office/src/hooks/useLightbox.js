// hooks/useLightbox.js
import { useState } from 'react';

export const useLightbox = () => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const openLightbox = (index = 0) => {
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  const navigateLightbox = (direction) => {
    setCurrentImageIndex(prev => {
      if (direction === 'prev') {
        return prev === 0 ? prev : prev - 1;
      } else {
        return prev === prev ? prev : prev + 1;
      }
    });
  };

  const goToImage = (index) => {
    setCurrentImageIndex(index);
  };

  return {
    lightboxOpen,
    currentImageIndex,
    openLightbox,
    closeLightbox,
    navigateLightbox,
    goToImage
  };
};
import React from 'react';
import { Wifi, Tv, Wind, Coffee, Car, Utensils, Check } from 'lucide-react';

/**
 * Retourne l'icône appropriée pour un équipement donné
 * @param {string} amenity - Nom de l'équipement
 * @returns {JSX.Element} - Composant icône React
 */
export const getAmenityIcon = (amenity) => {
  const amenityLower = amenity.toLowerCase();
  
  if (amenityLower.includes('wifi')) return React.createElement(Wifi, { className: "h-4 w-4" });
  if (amenityLower.includes('tv')) return React.createElement(Tv, { className: "h-4 w-4" });
  if (amenityLower.includes('climat') || amenityLower.includes('air')) return React.createElement(Wind, { className: "h-4 w-4" });
  if (amenityLower.includes('bar') || amenityLower.includes('café')) return React.createElement(Coffee, { className: "h-4 w-4" });
  if (amenityLower.includes('parking')) return React.createElement(Car, { className: "h-4 w-4" });
  if (amenityLower.includes('restaurant')) return React.createElement(Utensils, { className: "h-4 w-4" });
  
  return React.createElement(Check, { className: "h-4 w-4" });
};

export default getAmenityIcon;
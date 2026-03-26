import React from 'react';
import { Check, Wifi, Car, Coffee, Waves, Star, Dumbbell, Utensils, Wind } from 'lucide-react';

const AmenitiesSection = ({ equipements, services }) => {
  const iconComponents = {
    Wifi: Wifi,
    Car: Car,
    Coffee: Coffee,
    Waves: Waves,
    Star: Star,
    Dumbbell: Dumbbell,
    Utensils: Utensils,
    Wind: Wind
  };

  const categories = {
    essentiel: 'Équipements essentiels',
    loisirs: 'Loisirs & Détente',
    services: 'Services'
  };
  // Grouper les équipements par catégorie
  const groupedEquipements = equipements?.reduce((acc, eq) => {
    const categorie = eq.categorie || 'essentiel';
    if (!acc[categorie]) acc[categorie] = [];
    acc[categorie].push(eq);
    return acc;
  }, {}) || {};

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Équipements & Services</h2>
      
      {/* Équipements par catégorie */}
      {Object.entries(groupedEquipements).map(([categorie, items]) => (
        <div key={categorie} className="mb-6 last:mb-0">
          <h3 className="font-semibold text-gray-900 mb-3">{categories[categorie] || categorie}</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {items.map(eq => {
              const IconComponent = iconComponents[eq.icon] || Star;
              return (
                <div key={eq.id} className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <IconComponent className="w-5 h-5 text-blue-600 mr-3" />
                  <span className="text-sm text-gray-700">{eq.nom}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      
      {/* Services */}
      {services && services.length > 0 && (
        <div className="border-t border-gray-200 mt-6 pt-6">
          <h3 className="font-semibold text-gray-900 mb-3">Services inclus</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {services.map((service, idx) => (
              <div key={idx} className="flex items-center text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                <span>{service}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AmenitiesSection;
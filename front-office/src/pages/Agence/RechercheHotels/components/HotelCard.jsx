import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Star, Heart, Check, Wifi, Waves, Car, Coffee } from 'lucide-react';

const HotelCard = ({ hotel ,searchParams }) => {
  const [isFavorite, setIsFavorite] = useState(hotel.favori);
  const navigate = useNavigate(); // Hook pour la navigation
  
  const renderStars = (count) => {
    return Array(count).fill(0).map((_, i) => (
      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
    ));
  };
  
  const getPolitiqueLabel = (politique) => {
    const labels = {
      'flexible': 'Annulation gratuite',
      'moderee': 'Annulation modérée',
      'stricte': 'Conditions strictes'
    };
    return labels[politique] || politique;
  };

  
  return (
    <div onClick={() =>navigate(`/agence/hotel-search/detail/${hotel.slug}`,{ state: { searchParams } })} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden cursor-pointer hover:shadow-lg hover:bg-gray-100 transition-shadow">
      <div className="md:flex">
        <div className="md:w-1/3 relative">
          <img
            src={hotel.imageUrl}
            alt={hotel.nom}
            className="w-full h-64 md:h-full object-cover"
          />
          
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {hotel.premium && (
              <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                Premium
              </span>
            )}
          </div>
          
          <button
            onClick={() => setIsFavorite(!isFavorite)}
            className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
          </button>
          
          <div className="absolute bottom-4 right-4 bg-black/70 text-white text-xs px-2 py-1 rounded">
            {hotel.images.length} photos
          </div>
        </div>
        
        <div className="md:w-2/3 p-6 flex flex-col">
          <div className="flex-1">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-1">{hotel.nom}</h3>
                <div className="flex items-center mb-2">
                  {renderStars(hotel.etoiles)}
                </div>
                <p className="text-sm text-gray-600 flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  {hotel.adresse}
                </p>
              </div>
              
              <div className="ml-4 text-right">
                <div className="bg-blue-600 text-white font-bold px-3 py-2 rounded-lg">
                  {hotel.note.toFixed(1)}
                </div>
                <p className="text-xs text-gray-500 mt-1">{hotel.nombreAvis} avis</p>
              </div>
            </div>
            
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">
              {hotel.description}
            </p>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {hotel.equipements.slice(0, 6).map(eq => {
                const icons = {
                  wifi: <Wifi className="w-4 h-4" />,
                  piscine: <Waves className="w-4 h-4" />,
                  parking: <Car className="w-4 h-4" />,
                  spa: <Star className="w-4 h-4" />,
                  restaurant: <Coffee className="w-4 h-4" />
                };
                return (
                  <span key={eq} className="inline-flex items-center text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                    {icons[eq]}
                    <span className="ml-1 capitalize">{eq}</span>
                  </span>
                );
              })}
              {hotel.equipements.length > 6 && (
                <span className="text-xs text-gray-500">
                  +{hotel.equipements.length - 6} autres
                </span>
              )}
            </div>            
            <div className="flex items-center text-sm text-green-600 mb-4">
              <Check className="w-4 h-4 mr-1" />
              {getPolitiqueLabel(hotel.politiqueAnnulation)}
            </div>
          </div>
          
          <div className="border-t border-gray-200 pt-4 mt-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-sm text-gray-500">À partir de</p>
                <div className="flex items-baseline">
                  <span className="text-3xl font-bold text-gray-900">
                    {hotel.prixParNuit.toLocaleString('fr-MA')}
                  </span>
                  <span className="text-gray-600 ml-1">MAD</span>
                  <span className="text-sm text-gray-500 ml-2">/ nuit</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Commission: {hotel.commission.toLocaleString('fr-MA')} MAD (12%)
                </p>
              </div>
              
              <div className="flex flex-col gap-2">
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition-colors">
                  Réserver
                </button>
                
                <button
                  onClick={() =>navigate(`/agence/hotel-search/detail/${hotel.slug}`,{ state: { searchParams } })}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
                >
                  Voir détails →
                </button>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelCard;
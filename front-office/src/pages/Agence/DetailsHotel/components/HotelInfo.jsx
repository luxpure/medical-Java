import React from 'react';
import { Star, MapPin, Phone, Mail, Navigation } from 'lucide-react';

const HotelInfo = ({ hotel }) => {
  const renderStars = (count) => {
    return Array(count).fill(0).map((_, i) => (
      <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
    ));
  };
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {hotel.premium && (
              <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                Premium
              </span>
            )}
            <div className="flex items-center">
              {renderStars(hotel.etoiles)}
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{hotel.nom}</h1>
          
          <div className="flex items-center text-gray-600 mb-3">
            <MapPin className="w-5 h-5 mr-2" />
            <span>{hotel.adresse}, {hotel.ville}</span>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-600">
            {hotel.distanceCentre > 0 && (
              <span>📍 {hotel.distanceCentre} km du centre</span>
            )}
            {hotel.distanceAeroport > 0 && (
              <span>✈️ {hotel.distanceAeroport} km de l'aéroport</span>
            )}
          </div>
        </div>
        
        {/* Note */}
        <div className="text-right ml-6">
          <div className="bg-blue-600 text-white font-bold text-2xl px-4 py-3 rounded-xl mb-1">
            {hotel.note?.toFixed(1) || '4.5'}
          </div>
          <p className="text-sm text-gray-600">Excellent</p>
          <p className="text-xs text-gray-500">{hotel.nombreAvis || 0} avis</p>
        </div>
      </div>
      
      {/* Description */}
      <div className="border-t border-gray-200 pt-4">
        <p className="text-gray-700 leading-relaxed whitespace-pre-line">{hotel.description}</p>
      </div>
      
      {/* Contact */}
      {(hotel.contact?.telephone || hotel.contact?.email || hotel.contact?.site) && (
        <div className="border-t border-gray-200 mt-6 pt-4">
          <h3 className="font-semibold text-gray-900 mb-3">Contact</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {hotel.contact.telephone && (
              <div className="flex items-center text-sm text-gray-600">
                <Phone className="w-4 h-4 mr-2" />
                <span>{hotel.contact.telephone}</span>
              </div>
            )}
            {hotel.contact.email && (
              <div className="flex items-center text-sm text-gray-600">
                <Mail className="w-4 h-4 mr-2" />
                <span>{hotel.contact.email}</span>
              </div>
            )}
            {hotel.contact.site && (
              <div className="flex items-center text-sm text-gray-600">
                <Navigation className="w-4 h-4 mr-2" />
                <span>{hotel.contact.site}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelInfo;
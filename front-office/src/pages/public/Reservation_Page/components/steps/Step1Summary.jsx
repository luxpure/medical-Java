// src/pages/ReservationPage/components/steps/Step1Summary.jsx
import React from 'react';
import { ChevronRight, MapPin, Star, Wifi, Coffee } from 'lucide-react';
import { formatPrice, formatDate } from '../../utils/priceCalculations';

/**
 * Step 1: Résumé de la réservation
 */
const Step1Summary = ({ selectedRoom, searchParams, hotel, totals, onNext }) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Récapitulatif de votre séjour
        </h2>
        <p className="text-gray-600">
          Vérifiez les détails avant de continuer
        </p>
      </div>

      {/* Hôtel */}
      <div className="bg-gray-50 rounded-xl p-6">
        <h3 className="font-semibold text-gray-900 mb-2">{hotel.nom}</h3>
        <div className="flex items-center text-sm text-gray-600 mb-2">
          <MapPin className="h-4 w-4 mr-1" />
          <span>{hotel.adresse}, {hotel.ville}</span>
        </div>
        {hotel.etoiles && (
          <div className="flex items-center">
            {[...Array(hotel.etoiles)].map((_, i) => (
              <Star key={i} className="h-4 w-4 text-yellow-400 fill-yellow-400" />
            ))}
          </div>
        )}
      </div>

      {/* Chambre */}
      <div className="border border-gray-200 rounded-xl p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              {selectedRoom.type_chambre?.nom || 'Chambre'} #{selectedRoom.numero_chambre}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Capacité: {selectedRoom.type_chambre?.capacite_max || 2} personnes
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-blue-600">
              {formatPrice(selectedRoom.prix_nuitee)}
            </p>
            <p className="text-xs text-gray-500">par nuit</p>
          </div>
        </div>

        {/* Équipements */}
        {selectedRoom.equipements && selectedRoom.equipements.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {selectedRoom.equipements.slice(0, 4).map((eq, index) => (
              <span key={index} className="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs">
                {eq.nom === 'WiFi' && <Wifi className="h-3 w-3 mr-1" />}
                {eq.nom === 'Petit-déjeuner' && <Coffee className="h-3 w-3 mr-1" />}
                {eq.nom}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 rounded-xl p-4">
          <p className="text-xs text-blue-700 mb-1">Arrivée</p>
          <p className="font-semibold text-gray-900">
            {formatDate(searchParams.check_in)}
          </p>
          <p className="text-xs text-gray-600 mt-1">À partir de 15h00</p>
        </div>
        <div className="bg-blue-50 rounded-xl p-4">
          <p className="text-xs text-blue-700 mb-1">Départ</p>
          <p className="font-semibold text-gray-900">
            {formatDate(searchParams.check_out)}
          </p>
          <p className="text-xs text-gray-600 mt-1">Jusqu'à 11h00</p>
        </div>
      </div>

      {/* Voyageurs */}
      <div className="bg-gray-50 rounded-xl p-4">
        <p className="text-sm text-gray-600 mb-1">Nombre de voyageurs</p>
        <p className="font-semibold text-gray-900">
          {searchParams.adults} adulte{searchParams.adults > 1 ? 's' : ''}
          {searchParams.children > 0 && `, ${searchParams.children} enfant${searchParams.children > 1 ? 's' : ''}`}
        </p>
      </div>

      {/* Résumé Prix */}
      <div className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-xl p-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-700">Total pour {selectedRoom.nights} nuit{selectedRoom.nights > 1 ? 's' : ''}</span>
          <span className="text-2xl font-bold text-blue-600">
            {formatPrice(selectedRoom.prix_total_ttc)}
          </span>
        </div>
        <p className="text-xs text-gray-600">Taxes et frais inclus</p>
      </div>

      {/* Bouton */}
      <button
        onClick={onNext}
        className="w-full bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl flex items-center justify-center group"
      >
        <span>Continuer</span>
        <ChevronRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
};

export default Step1Summary;

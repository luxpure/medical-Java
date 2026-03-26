import React, { useMemo } from 'react';
import { 
  Hotel, 
  Calendar, 
  Users, 
  Moon, 
  Bed,
  DollarSign,
  Receipt,
  TrendingUp
} from 'lucide-react';

const ReservationSummary = ({ bookingData = {}, currentStep }) => {
  // Extraction et calcul des données essentielles
  const summary = useMemo(() => {
    if (!bookingData || !bookingData.room) return {};

    return {
      hotelName: bookingData.hotel.name,
      hotelImage: bookingData.hotel.image,
      roomType: bookingData.room.type,
      roomNumber: bookingData.room.number,
      checkIn: bookingData.stay.checkIn,
      checkOut: bookingData.stay.checkOut,
      nights: bookingData.stay.nights,
      adults: bookingData.guests.adults,
      children: bookingData.guests.children,
      totalGuests: bookingData.guests.total,
      pricePerNight: bookingData.room.pricePerNight,
      basePrice: bookingData.pricing.baseHT,
      taxesAmount: bookingData.pricing.taxes,
      totalPrice: bookingData.pricing.totalTTC
    };
  }, [bookingData]);


  // Formatage des dates
  const formatDate = (dateStr) => {
    if (!dateStr) return '--';
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      {/* En-tête avec progression */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
              <Hotel className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-lg font-bold text-white">Résumé</h3>
          </div>
          <div className="bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <span className="text-sm font-semibold text-white">Étape {currentStep}/6</span>
          </div>
        </div>
        
        {/* Barre de progression */}
        <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
          <div 
            className="bg-white h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${(currentStep / 6) * 100}%` }}
          />
        </div>
      </div>

      {/* Image de l'hôtel */}
      {summary.hotelImage && (
        <div className="relative h-32 overflow-hidden">
          <img 
            src={summary.hotelImage} 
            alt={summary.hotelName}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4">
            <p className="text-white font-bold text-lg truncate">{summary.hotelName}</p>
          </div>
        </div>
      )}

      {/* Informations principales */}
      <div className="p-5 space-y-4">
        
        {/* Chambre */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="bg-white p-2 rounded-lg shadow-sm">
                <Bed className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-purple-600 font-semibold mb-0.5">Chambre</p>
                <p className="text-sm font-bold text-gray-900">{summary.roomType}</p>
                {summary.roomNumber && (
                  <p className="text-xs text-gray-600">N° {summary.roomNumber}</p>
                )}
              </div>
            </div>
            <div className="bg-white px-3 py-1.5 rounded-full border border-purple-200">
              <p className="text-xs font-bold text-purple-700">
                {summary.pricePerNight.toLocaleString('fr-MA')} MAD
              </p>
              <p className="text-[10px] text-gray-500 text-center">/ nuit</p>
            </div>
          </div>
        </div>

        {/* Dates du séjour */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">
            <Calendar className="w-3.5 h-3.5" />
            <span>Séjour</span>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <p className="text-[10px] text-blue-600 font-medium mb-1">Arrivée</p>
              <p className="text-xs font-bold text-gray-900">{formatDate(summary.checkIn)}</p>
            </div>
            
            <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200">
              <p className="text-[10px] text-indigo-600 font-medium mb-1">Départ</p>
              <p className="text-xs font-bold text-gray-900">{formatDate(summary.checkOut)}</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 py-2 bg-gray-50 rounded-lg">
            <Moon className="w-4 h-4 text-indigo-600" />
            <span className="text-sm font-semibold text-gray-700">
              {summary.nights} nuit{summary.nights > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Voyageurs */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-lg shadow-sm">
                <Users className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-green-600 font-semibold mb-0.5">Voyageurs</p>
                <p className="text-sm font-bold text-gray-900">
                  {summary.adults} adulte{summary.adults > 1 ? 's' : ''}
                </p>
                {summary.children > 0 && (
                  <p className="text-xs text-gray-600">
                    {summary.children} enfant{summary.children > 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </div>
            <div className="bg-white px-4 py-2 rounded-full border border-green-200">
              <p className="text-2xl font-bold text-green-700">{summary.totalGuests}</p>
            </div>
          </div>
        </div>

        {/* Détails tarifaires */}
        <div className="space-y-3 pt-3 border-t-2 border-gray-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">
            <Receipt className="w-3.5 h-3.5" />
            <span>Tarification</span>
          </div>

          {/* Prix de base */}
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Prix de base (HT)</span>
            <span className="font-semibold text-gray-900">
              {summary.basePrice.toLocaleString('fr-MA')} MAD
            </span>
          </div>

          {/* Taxes */}
          {summary.taxesAmount > 0 && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Taxes</span>
              <span className="font-semibold text-gray-900">
                {summary.taxesAmount.toLocaleString('fr-MA')} MAD
              </span>
            </div>
          )}

          {/* Total */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl p-4 mt-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-blue-200" />
                  <p className="text-sm font-semibold text-white">Total à payer</p>
                </div>
                <p className="text-xs text-blue-200">Toutes taxes comprises</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-white">
                  {summary.totalPrice.toLocaleString('fr-MA')}
                </p>
                <p className="text-xs text-blue-200">MAD</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Pied de page informatif */}
      <div className="px-5 pb-4">
        <div className="bg-gray-50 rounded-lg p-3 flex items-start gap-2">
          <DollarSign className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-gray-600 leading-relaxed">
            Prix garantis et validés par le serveur. Aucun frais caché.
          </p>
        </div>
      </div>
    </div>
  );
};

export default React.memo(ReservationSummary);
import React, { useMemo } from 'react';
import { 
  Calendar, 
  Users, 
  CreditCard, 
  MapPin,
  Shield,
  Info,
  User,
  Moon
} from 'lucide-react';

const BookingPanel = ({ 
  hotel, 
  selectedRoom, 
  searchParams, 
  reservationDetails, 
  onBook 
}) => {
  
  // Calculs des données de tarification
  const pricing = useMemo(() => {
    if (!selectedRoom?.tarification) {
      return null;
    }

    const tarif = selectedRoom.tarification;
    
    return {
      nights: tarif.prix.nuits || 0,
      pricePerNight: tarif.prix.par_nuit || 0,
      basePrice: tarif.prix.ht || 0,
      taxes: tarif.taxes || { tva: { taux: 0, montant: 0 }, sejour: { montant: 0 }, total: 0 },
      totalPrice: tarif.prix.total || 0
    };
  }, [selectedRoom]);

  // Validation de la réservation
  const isBookingValid = useMemo(() => {
    return selectedRoom && 
           reservationDetails.check_in && 
           reservationDetails.check_out &&
           new Date(reservationDetails.check_out) > new Date(reservationDetails.check_in);
  }, [selectedRoom, reservationDetails]);
  // Handler de réservation
  const handleBook = () => {
    if (!isBookingValid) return;
    const bookingData = {
      hotel: {
        id: hotel?.id,
        name: hotel?.nom,
        image: hotel?.images?.[0]
      },
      room: {
        id: selectedRoom.id,
        type: selectedRoom.type,
        number: selectedRoom.numero,
        pricePerNight: selectedRoom.tarification.prix.par_nuit,
        capacity: selectedRoom.capaciteMax
      },
      stay: {
        checkIn: reservationDetails.check_in,
        checkOut: reservationDetails.check_out,
        nights: selectedRoom.tarification.prix.nuits
      },
      guests: {
        adults: reservationDetails.adults || 1,
        children: reservationDetails.children || 0,
        total: (reservationDetails.adults || 1) + (reservationDetails.children || 0)
      },
      pricing: {
        baseHT: selectedRoom.tarification.prix.ht,
        taxes: selectedRoom.tarification.taxes,
        totalTTC: selectedRoom.tarification.prix.total,
        commissions: selectedRoom.tarification.commissions,
        repartition: selectedRoom.tarification.repartition
      },
      payment: {
        method: null,
        status: "pending"
      },
      metadata: {
        createdAt: Date.now(),
        draft: true
      }
    };
    onBook?.(bookingData);
  };

  return (
    <div className="sticky top-4 bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
      {/* Header élégant */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6">
        <h3 className="text-xl font-bold text-white mb-2">Votre réservation</h3>
        {hotel?.nom && (
          <p className="text-blue-100 text-sm font-medium">{hotel.nom}</p>
        )}
      </div>

      {/* Informations de recherche */}
      {searchParams?.destination && (
        <div className="px-6 pt-4">
          <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
            <MapPin className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <span className="font-medium">{searchParams.destination}</span>
          </div>
        </div>
      )}

      {/* Dates du séjour */}
      <div className="px-6 py-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <Calendar className="w-4 h-4 text-blue-600" />
          <span>Dates du séjour</span>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
            <p className="text-xs text-blue-600 font-medium mb-1">Arrivée</p>
            <p className="text-sm font-bold text-gray-900">
              {reservationDetails.check_in ? 
                new Date(reservationDetails.check_in).toLocaleDateString('fr-FR', { 
                  day: 'numeric', 
                  month: 'short' 
                }) : '-'}
            </p>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200">
            <p className="text-xs text-purple-600 font-medium mb-1">Départ</p>
            <p className="text-sm font-bold text-gray-900">
              {reservationDetails.check_out ? 
                new Date(reservationDetails.check_out).toLocaleDateString('fr-FR', { 
                  day: 'numeric', 
                  month: 'short' 
                }) : '-'}
            </p>
          </div>
        </div>

        {pricing && pricing.nights > 0 && (
          <div className="flex items-center justify-center gap-2 py-2">
            <Moon className="w-4 h-4 text-indigo-600" />
            <span className="text-sm font-semibold text-gray-700">
              {pricing.nights} nuit{pricing.nights > 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>

      {/* Voyageurs */}
      <div className="px-6 pb-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
          <Users className="w-4 h-4 text-blue-600" />
          <span>Voyageurs</span>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-lg shadow-sm">
                <User className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">
                  {reservationDetails.adults || 0} adulte{reservationDetails.adults > 1 ? 's' : ''}
                </p>
                {reservationDetails.children > 0 && (
                  <p className="text-xs text-gray-600">
                    {reservationDetails.children} enfant{reservationDetails.children > 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-green-700">
                {(reservationDetails.adults || 0) + (reservationDetails.children || 0)}
              </p>
              <p className="text-xs text-gray-500">Total</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chambre sélectionnée */}
      {selectedRoom && (
        <div className="px-6 pb-4">
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Info className="w-4 h-4 text-amber-600" />
                  <p className="text-xs font-semibold text-amber-700">Chambre sélectionnée</p>
                </div>
                <p className="text-lg font-bold text-gray-900">{selectedRoom.type}</p>
                <p className="text-sm text-gray-600">Chambre #{selectedRoom.numero}</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-amber-700">
                  {selectedRoom.tarification.prix.par_nuit.toLocaleString('fr-MA')}
                </p>
                <p className="text-xs text-amber-600">MAD/nuit</p>
              </div>
            </div>
            
            <div className="flex items-center justify-between pt-3 border-t border-amber-200">
              <div className="flex items-center gap-1 text-sm text-gray-700">
                <User className="w-3.5 h-3.5" />
                <span>{selectedRoom.capaciteMax} pers. max</span>
              </div>
              <div className="bg-white px-3 py-1 rounded-full text-xs font-medium text-amber-700 border border-amber-200">
                {selectedRoom.superficie}m²
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Détails tarifaires */}
      {pricing && (
        <div className="px-6 pb-4">
          <div className="bg-gray-50 rounded-xl p-5 space-y-3">
            {/* Prix de base */}
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">
                {pricing.pricePerNight.toLocaleString('fr-MA')} MAD × {pricing.nights} nuit{pricing.nights > 1 ? 's' : ''}
              </span>
              <span className="font-semibold text-gray-900">
                {pricing.basePrice.toLocaleString('fr-MA')} MAD
              </span>
            </div>

            {/* Taxes */}
            <div className="space-y-2 pt-2 border-t border-gray-200">
              <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Taxes incluses</p>
              
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">TVA ({pricing.taxes.tva.taux}%)</span>
                <span className="font-medium text-gray-900">
                  {pricing.taxes.tva.montant.toLocaleString('fr-MA')} MAD
                </span>
              </div>
              
              {pricing.taxes.sejour?.montant > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Taxe de séjour</span>
                  <span className="font-medium text-gray-900">
                    {pricing.taxes.sejour.montant.toLocaleString('fr-MA')} MAD
                  </span>
                </div>
              )}
            </div>

            {/* Total */}
            <div className="pt-3 border-t-2 border-gray-300 flex justify-between items-center">
              <div>
                <p className="text-base font-bold text-gray-900">Total à payer</p>
                <p className="text-xs text-gray-500">TTC</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-blue-600">
                  {pricing.totalPrice.toLocaleString('fr-MA')}
                </p>
                <p className="text-sm text-gray-600">MAD</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bouton de réservation */}
      <div className="p-6 border-t border-gray-200 space-y-3">
        <button
          onClick={handleBook}
          disabled={!isBookingValid}
          className={`w-full font-semibold py-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 ${
            isBookingValid
              ? 'bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          <CreditCard className="w-5 h-5" />
          {isBookingValid ? 'Continuer la réservation' : 'Sélectionnez une chambre'}
        </button>
        
        {/* Informations de sécurité */}
        <div className="flex items-center justify-center gap-2 text-xs text-gray-500 pt-2">
          <Shield className="w-3.5 h-3.5 text-green-600" />
          <span>Paiement sécurisé • Annulation flexible</span>
        </div>
      </div>
    </div>
  );
};

export default BookingPanel;
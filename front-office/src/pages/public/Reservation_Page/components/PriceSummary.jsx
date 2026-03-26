// src/pages/ReservationPage/components/PriceSummary.jsx
import React from 'react';
import { Calendar, Users, Bed, Tag } from 'lucide-react';
import { formatPrice, formatDate } from '../utils/priceCalculations';

/**
 * Résumé des prix dans la sidebar
 */
const PriceSummary = ({ selectedRoom, searchParams, selectedServices}) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
      {/* Chambre */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-3">
          Votre Réservation
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center text-gray-700">
            <Bed className="h-4 w-4 mr-2 text-blue-600" />
            <span>{selectedRoom.type_chambre?.nom || 'Chambre'} #{selectedRoom.numero_chambre}</span>
          </div>
          <div className="flex items-center text-gray-700">
            <Calendar className="h-4 w-4 mr-2 text-blue-600" />
            <span>{selectedRoom.nights} nuit{selectedRoom.nights > 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center text-gray-700">
            <Users className="h-4 w-4 mr-2 text-blue-600" />
            <span>{searchParams.adults} adulte{searchParams.adults > 1 ? 's' : ''}{searchParams.children > 0 ? `, ${searchParams.children} enfant${searchParams.children > 1 ? 's' : ''}` : ''}</span>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-4">
        <div className="text-xs text-gray-600 mb-1">Arrivée</div>
        <div className="font-semibold text-gray-900">
          {formatDate(searchParams.check_in)}
        </div>
        <div className="text-xs text-gray-600 mt-3 mb-1">Départ</div>
        <div className="font-semibold text-gray-900">
          {formatDate(searchParams.check_out)}
        </div>
      </div>

      {/* Détails des prix */}
      <div className="border-t border-gray-200 pt-4 space-y-3">
        <h4 className="font-semibold text-gray-900 mb-3">Détail des Prix</h4>
        
        {/* Chambre */}
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">
            Chambre ({selectedRoom.nights} nuit{selectedRoom.nights > 1 ? 's' : ''})
          </span>
          <span className="font-medium text-gray-900">
            {formatPrice(selectedRoom.prix_nuitee)}
          </span>
        </div>

        {/* Services */}
        {selectedServices.length > 0 && (
          <>
            {selectedServices.map((service) => (
              <div key={service.service_id} className="flex justify-between text-sm">
                <span className="text-gray-600 flex items-center">
                  <Tag className="h-3 w-3 mr-1" />
                  {service.name} (x{service.quantity})
                </span>
                <span className="font-medium text-gray-900">
                  {formatPrice(service.price * service.quantity)}
                </span>
              </div>
            ))}
          </>
        )}

        {/* Total HT */}
        <div className="flex justify-between text-sm pt-2 border-t border-gray-100">
          <span className="text-gray-600">Sous-total HT</span>
          <span className="font-medium text-gray-900">
            {formatPrice(selectedRoom.prix_base_ht)}
          </span>
        </div>

        {/* TVA */}
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">TVA ({selectedRoom.taxes.tva.taux})</span>
          <span className="font-medium text-gray-900">
            {formatPrice(selectedRoom.taxes.tva.montant)}
          </span>
        </div>

        {/* Taxe de séjour */}
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Taxe de séjour</span>
          <span className="font-medium text-gray-900">
            {formatPrice(selectedRoom.taxes.sejour.montant)}
          </span>
        </div>
      </div>

      {/* Total */}
      <div className="border-t-2 border-gray-300 pt-4">
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-gray-900">Total TTC</span>
          <span className="text-2xl font-bold text-blue-600">
            {formatPrice(selectedRoom.prix_total_ttc)}
          </span>
        </div>
      </div>

      {/* Politique d'annulation */}
      <div className="bg-blue-50 rounded-xl p-4 text-xs text-blue-900">
        <p className="font-semibold mb-1">✓ Annulation gratuite</p>
        <p className="text-blue-700">
          Jusqu'à 24h avant l'arrivée
        </p>
      </div>
    </div>
  );
};

export default PriceSummary;

// src/components/steps/Step4Paiement/PaymentSummary.jsx

import React from "react";

const PaymentSummary = ({ reservation, bookingData, nights, totalAmount }) => {
  const pricing = bookingData.pricing;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 sticky top-4">
      <h3 className="text-xl font-bold mb-4">📋 Récapitulatif</h3>

      <div className="space-y-4">
        {/* Client */}
        <div className="pb-4 border-b">
          <h4 className="text-sm font-semibold text-gray-500 mb-2">CLIENT</h4>
          <p className="font-medium">
            {reservation.client.prenom} {reservation.client.nom}
          </p>
          <p className="text-sm text-gray-600">{reservation.client.email}</p>
        </div>

        {/* Séjour */}
        <div className="pb-4 border-b">
          <h4 className="text-sm font-semibold text-gray-500 mb-2">SÉJOUR</h4>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Chambre:</span>
              <span className="font-medium">{bookingData.room.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Arrivée:</span>
              <span className="font-medium">{reservation.stay.checkIn}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Départ:</span>
              <span className="font-medium">{reservation.stay.checkOut}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Nuits:</span>
              <span className="font-medium">{nights}</span>
            </div>
          </div>
        </div>

        {/* Tarification */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Chambres HT:</span>
            <span>{pricing.baseHT} MAD</span>
          </div>
          
          {reservation.pricing.extrasTotal > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600">Services extras:</span>
              <span>{reservation.pricing.extrasTotal} MAD</span>
            </div>
          )}

          <div className="flex justify-between">
            <span className="text-gray-600">TVA ({pricing.taxes.tva.taux}%):</span>
            <span>{pricing.taxes.tva.montant} MAD</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-600">Taxe séjour:</span>
            <span>{pricing.taxes.sejour.montant} MAD</span>
          </div>

          <div className="pt-2 border-t-2 border-gray-300">
            <div className="flex justify-between items-center">
              <span className="font-bold text-lg">TOTAL TTC:</span>
              <span className="font-bold text-2xl text-blue-600">
                {totalAmount.toFixed(2)} MAD
              </span>
            </div>
          </div>
        </div>

        {/* Commissions (info agence) */}
        <div className="bg-blue-50 rounded-lg p-3 space-y-1 text-xs">
          <h4 className="font-semibold text-blue-900 mb-1">💼 Commissions</h4>
          <div className="flex justify-between text-blue-800">
            <span>Commission agence:</span>
            <span className="font-medium">{pricing.commissions.agence.montant} MAD</span>
          </div>
          <div className="flex justify-between text-blue-800">
            <span>Reversement hôtel:</span>
            <span className="font-medium">{pricing.repartition.hotel_net} MAD</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSummary;
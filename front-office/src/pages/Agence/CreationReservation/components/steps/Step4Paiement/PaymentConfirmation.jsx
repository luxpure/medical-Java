// components/steps/Step4Paiement/PaymentConfirmation.jsx
import React from "react";

const PaymentConfirmation = ({ reservationId }) => {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center space-y-6 max-w-md">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
          <span className="text-5xl">✅</span>
        </div>
        
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Réservation Confirmée !
          </h2>
          <p className="text-gray-600">
            Votre réservation a été enregistrée avec succès
          </p>
        </div>

        {reservationId && (
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-blue-600 font-medium">
              Numéro de réservation
            </p>
            <p className="text-2xl font-bold text-blue-900">
              #{reservationId}
            </p>
          </div>
        )}

        <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
          <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
          <span>Redirection en cours...</span>
        </div>
      </div>
    </div>
  );
};

export default PaymentConfirmation;
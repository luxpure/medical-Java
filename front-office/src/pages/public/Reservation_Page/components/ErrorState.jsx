// src/pages/ReservationPage/components/ErrorState.jsx
import React from 'react';
import { AlertTriangle } from 'lucide-react';

/**
 * Composant d'état d'erreur
 */
const ErrorState = ({ error, onRetry, onClose }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-red-100">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="h-10 w-10 text-red-600" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            Impossible de charger la réservation
          </h2>
          
          <p className="text-gray-600 mb-6 leading-relaxed">
            {error}
          </p>

          <p className="text-sm text-gray-500 mb-8">
            Vérifiez que les dates et la chambre sélectionnée sont toujours disponibles.
          </p>
          
          <div className="space-y-3">
            {onRetry && (
              <button 
                onClick={onRetry}
                className="w-full bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
              >
                Réessayer
              </button>
            )}
            <button 
              onClick={onClose}
              className="w-full bg-gray-100 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-200 transition-colors font-medium"
            >
              ← Retour à la recherche
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorState;

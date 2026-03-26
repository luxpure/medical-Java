// src/pages/ReservationPage/components/LoadingState.jsx
import React from 'react';
import { Loader } from 'lucide-react';

/**
 * Composant d'état de chargement
 */
const LoadingState = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-teal-50">
      <div className="text-center">
        <div className="relative inline-block mb-6">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-teal-500 rounded-2xl flex items-center justify-center animate-pulse">
            <Loader className="h-10 w-10 text-white animate-spin" />
          </div>
        </div>
        
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          Chargement de votre réservation
        </h3>
        
        <p className="text-gray-600">
          Préparation de votre séjour...
        </p>
      </div>
    </div>
  );
};

export default LoadingState;

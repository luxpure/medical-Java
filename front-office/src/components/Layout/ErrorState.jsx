// components/common/Layout/ErrorState.jsx
import React from 'react';

const ErrorState = ({ error, onRetry }) => {
  return (
    <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl p-6 m-6">
      <p className="text-red-800 font-medium">Erreur: {error.message}</p>
      <button 
        onClick={onRetry}
        className="mt-4 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-all shadow-md"
      >
        Réessayer
      </button>
    </div>
  );
};

export default ErrorState;
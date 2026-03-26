import React from 'react';
import { Search } from 'lucide-react';

const NoResults = ({ onResetFilters }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Search className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        Aucun hôtel trouvé
      </h3>
      <p className="text-gray-600 mb-6">
        Essayez de modifier vos critères de recherche
      </p>
      <button 
        onClick={onResetFilters}
        className="text-blue-600 hover:text-blue-700 font-medium"
      >
        Réinitialiser les filtres
      </button>
    </div>
  );
};

export default NoResults;
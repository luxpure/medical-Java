import React from 'react';
import { Search } from 'lucide-react';
import HotelCard from './HotelCard';

const HotelsList = ({ hotels, loading ,searchParams}) => {
  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-pulse">
            <div className="md:flex">
              <div className="md:w-1/3 bg-gray-300 h-64 md:h-auto"></div>
              <div className="md:w-2/3 p-6">
                <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
                <div className="h-4 bg-gray-300 rounded w-1/2 mb-6"></div>
                <div className="h-4 bg-gray-300 rounded w-2/3 mb-2"></div>
                <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (hotels.length === 0) {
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
        <button className="text-blue-600 hover:text-blue-700 font-medium">
          Réinitialiser les filtres
        </button>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      {hotels.map(hotel => (
        <HotelCard key={hotel.id} hotel={hotel} searchParams={searchParams} />
      ))}
    </div>
  );
};

export default HotelsList;
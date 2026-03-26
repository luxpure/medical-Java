import React from 'react';
import { Map } from 'lucide-react';

const MapView = () => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
      <Map className="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        Vue carte
      </h3>
      <p className="text-gray-600">
        La vue carte sera implémentée prochainement
      </p>
    </div>
  );
};

export default MapView;
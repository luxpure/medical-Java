import React from 'react';
import { SortAsc } from 'lucide-react';

const SortOptions = ({ sortBy, setSortBy, resultCount }) => {
  const sortOptions = [
    { value: 'recommande', label: 'Recommandé' },
    { value: 'prix-asc', label: 'Prix croissant' },
    { value: 'prix-desc', label: 'Prix décroissant' },
    { value: 'note', label: 'Meilleure note' },
    { value: 'distance', label: 'Distance' },
    { value: 'popularite', label: 'Popularité' }
  ];
  
  return (
    <div className="flex items-center justify-between mb-6">
      <p className="text-gray-700">
        <span className="font-semibold">{resultCount}</span> hôtels trouvés
      </p>
      
      <div className="flex items-center space-x-4">
        <label className="flex items-center text-sm text-gray-600">
          <SortAsc className="w-4 h-4 mr-2" />
          Trier par:
        </label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {sortOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default SortOptions;
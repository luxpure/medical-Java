// components/hotel/RoomManagement/RoomTypeManagement/components/RoomTypeFilters.jsx
import { memo } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';

const RoomTypeFilters = memo(({ 
  searchTerm, 
  onSearchChange, 
  sortBy, 
  onSortChange 
}) => {
  const sortOptions = [
    { value: 'ordre_affichage', label: 'Ordre d\'affichage' },
    { value: 'nom', label: 'Nom (A-Z)' },
    { value: 'prix_base', label: 'Prix (Haut → Bas)' },
    { value: 'capacite_max', label: 'Capacité (Haut → Bas)' },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Barre de recherche */}
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-purple-600 transition-colors" />
          <input
            type="text"
            placeholder="Rechercher un type de chambre..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-12 pr-12 py-3.5 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all text-gray-900 placeholder-gray-400"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Effacer la recherche"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Tri */}
        <div className="md:w-64 relative group">
          <SlidersHorizontal className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-purple-600 transition-colors pointer-events-none" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full pl-12 pr-10 py-3.5 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all text-gray-900 appearance-none cursor-pointer bg-white"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Info de résultats */}
      {searchTerm && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-600">
            Recherche: <span className="font-semibold text-purple-600">"{searchTerm}"</span>
          </p>
        </div>
      )}
    </div>
  );
});

RoomTypeFilters.displayName = 'RoomTypeFilters';

export default RoomTypeFilters;
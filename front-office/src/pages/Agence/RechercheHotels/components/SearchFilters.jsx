import React, { useState } from 'react';
import { Filter, ChevronDown, Wifi, Waves, Car, Star, Coffee } from 'lucide-react';

const SearchFilters = ({ filters, updateFilter, toggleArrayFilter, resetFilters }) => {
  const [showFilters, setShowFilters] = useState(false);
  
  const equipementsList = [
    { id: 'wifi', label: 'WiFi', icon: Wifi },
    { id: 'piscine', label: 'Piscine', icon: Waves },
    { id: 'parking', label: 'Parking', icon: Car },
    { id: 'spa', label: 'Spa', icon: Star },
    { id: 'restaurant', label: 'Restaurant', icon: Coffee }
  ];
  
  const typesChambre = [
    { id: 'simple', label: 'Simple' },
    { id: 'double', label: 'Double' },
    { id: 'suite', label: 'Suite' }
  ];

  // Fonction helper pour vérifier si un item est dans un tableau
  const isItemInArray = (array, item) => {
    if (!array || !Array.isArray(array)) return false;
    return array.includes(item);
  };

  // Fonction helper pour vérifier si un filtre tableau est vide
  const isArrayFilterEmpty = (filterName) => {
    return !filters[filterName] || !Array.isArray(filters[filterName]) || filters[filterName].length === 0;
  };

  // Fonction sécurisée pour toggleArrayFilter
  const handleToggleArrayFilter = (filterName, value) => {
    // S'assurer que le filtre existe et est un tableau
    if (!filters[filterName] || !Array.isArray(filters[filterName])) {
      // Si le filtre n'existe pas, le créer avec le premier élément
      updateFilter(filterName, [value]);
    } else {
      toggleArrayFilter(filterName, value);
    }
  };

  // Compter le nombre de filtres actifs
  const countActiveFilters = () => {
    let count = 0;
    
    // Prix
    if (filters.prixMin > 0 || filters.prixMax < 5000) count++;
    
    // Type de chambre
    if (!isArrayFilterEmpty('typeChambre')) count++;
    
    // Équipements
    if (!isArrayFilterEmpty('equipements')) count++;
    
    // Note minimale
    if (filters.noteMin > 0) count++;
    
    // Distance
    if (filters.distanceMax) count++;
    
    // Politique d'annulation
    if (!isArrayFilterEmpty('politiqueAnnulation')) count++;
    
    return count;
  };

  const activeFiltersCount = countActiveFilters();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center text-gray-700 hover:text-gray-900 font-medium"
        >
          <Filter className="w-5 h-5 mr-2" />
          Filtres avancés
          {activeFiltersCount > 0 && (
            <span className="ml-2 bg-blue-600 text-white text-xs font-medium px-2 py-0.5 rounded-full">
              {activeFiltersCount}
            </span>
          )}
          <ChevronDown className={`w-5 h-5 ml-2 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>
        
        {activeFiltersCount > 0 && (
          <button
            onClick={resetFilters}
            className="text-sm text-red-600 hover:text-red-700 font-medium"
          >
            Réinitialiser ({activeFiltersCount})
          </button>
        )}
      </div>
      
      {showFilters && (
        <div className="p-6 space-y-6">
          {/* Prix */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Fourchette de prix (par nuit)
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="number"
                value={filters.prixMin || 0}
                onChange={(e) => updateFilter('prixMin', parseInt(e.target.value) || 0)}
                placeholder="Min"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-gray-500">—</span>
              <input
                type="number"
                value={filters.prixMax || 5000}
                onChange={(e) => updateFilter('prixMax', parseInt(e.target.value) || 5000)}
                placeholder="Max"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center justify-between mt-1">
              <span className="text-xs text-gray-500">0 MAD</span>
              <span className="text-xs text-gray-500">5000 MAD</span>
            </div>
          </div>
          
          {/* Type de chambre */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Type de chambre
            </label>
            <div className="flex flex-wrap gap-2">
              {typesChambre.map(type => (
                <button
                  key={type.id}
                  onClick={() => handleToggleArrayFilter('typeChambre', type.id)}
                  className={`px-4 py-2 rounded-lg border transition-colors ${
                    isItemInArray(filters.typeChambre, type.id)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-blue-600'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>
          
          {/* Équipements */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Équipements
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {equipementsList.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => handleToggleArrayFilter('equipements', id)}
                  className={`flex items-center justify-center px-4 py-3 rounded-lg border transition-colors ${
                    isItemInArray(filters.equipements, id)
                      ? 'bg-blue-50 text-blue-700 border-blue-300'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {label}
                </button>
              ))}
            </div>
          </div>
          
          {/* Note minimale */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Note minimale
            </label>
            <div className="flex items-center space-x-2">
              {[0, 3, 4, 4.5].map(note => (
                <button
                  key={note}
                  onClick={() => updateFilter('noteMin', note)}
                  className={`px-4 py-2 rounded-lg border transition-colors ${
                    filters.noteMin === note
                      ? 'bg-yellow-50 text-yellow-700 border-yellow-300'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-yellow-300'
                  }`}
                >
                  {note === 0 ? 'Tous' : `${note}+ ⭐`}
                </button>
              ))}
            </div>
          </div>
          
          {/* Distance */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Distance du centre-ville
            </label>
            <select
              value={filters.distanceMax || ''}
              onChange={(e) => updateFilter('distanceMax', e.target.value ? parseFloat(e.target.value) : null)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Toutes distances</option>
              <option value="1">Moins de 1 km</option>
              <option value="3">Moins de 3 km</option>
              <option value="5">Moins de 5 km</option>
              <option value="10">Moins de 10 km</option>
            </select>
          </div>
          
          {/* Politique d'annulation */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Politique d'annulation
            </label>
            <div className="space-y-2">
              {[
                { id: 'flexible', label: 'Flexible (annulation gratuite -24h)' },
                { id: 'moderee', label: 'Modérée (annulation gratuite -7j)' },
                { id: 'stricte', label: 'Stricte (annulation gratuite -30j)' }
              ].map(politique => (
                <label key={politique.id} className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isItemInArray(filters.politiqueAnnulation, politique.id)}
                    onChange={() => handleToggleArrayFilter('politiqueAnnulation', politique.id)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="ml-3 text-sm text-gray-700">{politique.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Filtres actifs */}
          {activeFiltersCount > 0 && (
            <div className="pt-4 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-900 mb-2">Filtres actifs :</h4>
              <div className="flex flex-wrap gap-2">
                {/* Prix */}
                {(filters.prixMin > 0 || filters.prixMax < 5000) && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Prix: {filters.prixMin || 0}-{filters.prixMax || 5000} MAD
                    <button
                      onClick={() => {
                        updateFilter('prixMin', 0);
                        updateFilter('prixMax', 5000);
                      }}
                      className="ml-1.5 text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                )}

                {/* Type chambre */}
                {!isArrayFilterEmpty('typeChambre') && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Types: {filters.typeChambre.length}
                    <button
                      onClick={() => updateFilter('typeChambre', [])}
                      className="ml-1.5 text-green-600 hover:text-green-800"
                    >
                      ×
                    </button>
                  </span>
                )}

                {/* Équipements */}
                {!isArrayFilterEmpty('equipements') && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    Équipements: {filters.equipements.length}
                    <button
                      onClick={() => updateFilter('equipements', [])}
                      className="ml-1.5 text-purple-600 hover:text-purple-800"
                    >
                      ×
                    </button>
                  </span>
                )}

                {/* Note */}
                {filters.noteMin > 0 && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Note: {filters.noteMin}+
                    <button
                      onClick={() => updateFilter('noteMin', 0)}
                      className="ml-1.5 text-yellow-600 hover:text-yellow-800"
                    >
                      ×
                    </button>
                  </span>
                )}

                {/* Distance */}
                {filters.distanceMax && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    Distance: {filters.distanceMax} km
                    <button
                      onClick={() => updateFilter('distanceMax', null)}
                      className="ml-1.5 text-red-600 hover:text-red-800"
                    >
                      ×
                    </button>
                  </span>
                )}

                {/* Politique */}
                {!isArrayFilterEmpty('politiqueAnnulation') && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                    Politiques: {filters.politiqueAnnulation.length}
                    <button
                      onClick={() => updateFilter('politiqueAnnulation', [])}
                      className="ml-1.5 text-indigo-600 hover:text-indigo-800"
                    >
                      ×
                    </button>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchFilters;
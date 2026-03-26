import React, { memo } from 'react';
import { Search, Filter, X, RotateCcw, Calendar } from 'lucide-react';

/**
 * 🎯 Composant FilterAndSearch - Réutilisable et flexible
 * 
 * @param {string} searchTerm - Terme de recherche actuel
 * @param {function} onSearchChange - Callback pour changement de recherche
 * @param {string} searchPlaceholder - Placeholder pour le champ de recherche
 * @param {array} filters - Liste des filtres à afficher
 * @param {function} onFilterChange - Callback pour changement de filtre
 * @param {object} dateRange - Plage de dates (optionnel)
 * @param {function} onDateRangeChange - Callback pour changement de dates
 * @param {boolean} showDateRange - Afficher les champs de dates
 * @param {function} onReset - Callback pour réinitialiser les filtres
 * @param {boolean} showActiveFilters - Afficher les filtres actifs sous forme de badges
 * @param {string} variant - Variante de style ('default', 'compact', 'extended')
 */
const FilterAndSearch = memo(({
  // Recherche
  searchTerm = '',
  onSearchChange,
  searchPlaceholder = 'Rechercher...',
  showSearchClear = true,
  
  // Filtres
  filters = [],
  onFilterChange,
  
  // Dates (optionnel)
  dateRange = {},
  onDateRangeChange,
  showDateRange = false,
  
  // Actions
  onReset,
  showResetButton = false,
  
  // Badges de filtres actifs
  showActiveFilters = false,
  
  // Style
  variant = 'default', // 'default' | 'compact' | 'extended'
  className = ''
}) => {
  // 🔍 Compter les filtres actifs
  const activeFiltersCount = filters.filter(f => 
    f.value && f.value !== 'all' && f.value !== ''
  ).length + (searchTerm ? 1 : 0);

  // 🎨 Styles selon variante
  const variantStyles = {
    default: 'bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100',
    compact: 'bg-white p-4 rounded-xl shadow-sm border border-gray-100',
    extended: 'bg-white p-6 rounded-2xl shadow-lg border border-gray-100'
  };

  // 🧹 Fonction de réinitialisation
  const handleReset = () => {
    if (onReset) {
      onReset();
    } else {
      // Réinitialisation par défaut
      onSearchChange?.('');
      filters.forEach(filter => {
        onFilterChange?.(filter.name, filter.defaultValue || 'all');
      });
      if (showDateRange && onDateRangeChange) {
        onDateRangeChange('from', '');
        onDateRangeChange('to', '');
      }
    }
  };

  return (
    <div className={`${variantStyles[variant]} ${className}`}>
      {/* 🔝 Ligne principale */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-end">
        
        {/* 🔍 Barre de recherche */}
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recherche
          </label>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all placeholder:text-gray-400"
            />
            {showSearchClear && searchTerm && (
              <button
                onClick={() => onSearchChange?.('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Effacer la recherche"
              >
                <X className="h-4 w-4 text-gray-400" />
              </button>
            )}
          </div>
        </div>

        {/* 🎛️ Filtres */}
        {filters.map((filter, index) => {
        // 1. On récupère la référence du composant icône
        const IconToRender = filter.icon; 
        
        return (
            <div key={filter.name || index} className={filter.className || 'flex-1 min-w-[200px]'}>
            {filter.label && (
                <label className="block text-sm font-medium text-gray-700 mb-2">
                {filter.label}
                </label>
            )}
            <div className="relative">
                {/* 2. On vérifie si IconToRender existe avant de l'instancier */}
                {IconToRender && (
                <IconToRender className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                )}
                
                <select
                value={filter.value}
                onChange={(e) => onFilterChange?.(filter.name, e.target.value)}
                // 3. Ajustement dynamique du padding si l'icône existe
                className={`w-full ${IconToRender ? 'pl-10' : 'pl-4'} pr-10 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all bg-white appearance-none cursor-pointer`}
                >
                {filter.options?.map(option => (
                    <option key={option.value} value={option.value}>
                    {option.label}
                    </option>
                ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
            </div>
            </div>
        );
        })}

        {/* 🔄 Bouton réinitialiser */}
        {showResetButton && (
          <div className="flex items-end">
            <button
              onClick={handleReset}
              disabled={activeFiltersCount === 0}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                activeFiltersCount > 0
                  ? 'bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-700 shadow-sm hover:shadow'
                  : 'bg-gray-50 text-gray-400 cursor-not-allowed'
              }`}
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Réinitialiser</span>
            </button>
          </div>
        )}
      </div>

      {/* 📅 Section dates conditionnelle */}
      {showDateRange && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-200">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date de début
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="date"
                value={dateRange.from || ''}
                onChange={(e) => onDateRangeChange?.('from', e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date de fin
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="date"
                value={dateRange.to || ''}
                onChange={(e) => onDateRangeChange?.('to', e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all"
              />
            </div>
          </div>
        </div>
      )}

      {/* 🏷️ Badges de filtres actifs */}
      {showActiveFilters && activeFiltersCount > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-gray-600">
              Filtres actifs ({activeFiltersCount}):
            </span>
            
            {searchTerm && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                <Search className="h-3 w-3" />
                "{searchTerm}"
                <button
                  onClick={() => onSearchChange?.('')}
                  className="hover:bg-blue-200 rounded-full p-0.5 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {filters.map((filter, index) => {
              if (!filter.value || filter.value === 'all' || filter.value === '') return null;
              
              const selectedOption = filter.options?.find(opt => opt.value === filter.value);
              const FilterIcon = filter.icon || Filter;
              
              return (
                <span 
                  key={filter.name || index}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                >
                  <FilterIcon className="h-3 w-3" />
                  {filter.label}: {selectedOption?.label || filter.value}
                  <button
                    onClick={() => onFilterChange?.(filter.name, filter.defaultValue || 'all')}
                    className="hover:bg-purple-200 rounded-full p-0.5 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});

FilterAndSearch.displayName = 'FilterAndSearch';

export default FilterAndSearch;
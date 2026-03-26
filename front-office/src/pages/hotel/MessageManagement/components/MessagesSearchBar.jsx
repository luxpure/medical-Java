import { useState } from 'react';
import { Search, Filter, X, RotateCcw } from 'lucide-react';

/**
 * 🔍 Barre de recherche et filtres des messages
 */
const MessagesSearchBar = ({ 
  filters, 
  onSearchChange, 
  onFilterChange, 
  onResetFilters 
}) => {
  const [showFilters, setShowFilters] = useState(false);

  const handleToggleFilters = () => {
    setShowFilters(!showFilters);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6">
      {/* Barre principale */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Champ de recherche */}
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
          <input
            type="text"
            placeholder="Rechercher par nom, email, sujet..."
            value={filters.search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 placeholder:text-gray-400"
          />
          {filters.search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Effacer la recherche"
            >
              <X className="h-4 w-4 text-gray-400" />
            </button>
          )}
        </div>

        {/* Bouton filtres */}
        <button
          onClick={handleToggleFilters}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
            showFilters
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Filter className="h-5 w-5" />
          <span>Filtres</span>
          {showFilters ? (
            <X className="h-4 w-4" />
          ) : (
            <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full">
              {Object.values(filters).filter(v => v && v !== 'all').length}
            </span>
          )}
        </button>
      </div>

      {/* Panneau de filtres étendu */}
      {showFilters && (
        <div className="mt-6 pt-6 border-t border-gray-200 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Type de demande */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Type de demande
              </label>
              <select
                value={filters.type_demande}
                onChange={(e) => onFilterChange('type_demande', e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all bg-white"
              >
                <option value="all">📋 Tous les types</option>
                <option value="information">ℹ️ Information</option>
                <option value="reservation">📅 Réservation</option>
                <option value="modification">✏️ Modification</option>
                <option value="annulation">❌ Annulation</option>
                <option value="reclamation">⚠️ Réclamation</option>
                <option value="autre">💬 Autre</option>
              </select>
            </div>

            {/* Statut */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Statut
              </label>
              <select
                value={filters.statut}
                onChange={(e) => onFilterChange('statut', e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all bg-white"
              >
                <option value="all">📊 Tous les statuts</option>
                <option value="nouveau">🔵 Non lu</option>
                <option value="lu">👁️ Lu</option>
                <option value="traite">✅ Traité</option>
                <option value="archive">🗄️ Archivé</option>
              </select>
            </div>

            {/* Bouton réinitialiser */}
            <div className="flex items-end">
              <button
                onClick={onResetFilters}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-700 rounded-xl font-semibold transition-all duration-300 shadow-sm hover:shadow"
              >
                <RotateCcw className="h-4 w-4" />
                Réinitialiser
              </button>
            </div>
          </div>

          {/* Filtres actifs */}
          {(filters.type_demande !== 'all' || filters.statut !== 'all' || filters.search) && (
            <div className="mt-4 flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-gray-600">Filtres actifs:</span>
              
              {filters.search && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                  Recherche: "{filters.search}"
                  <button
                    onClick={() => onSearchChange('')}
                    className="hover:bg-blue-200 rounded-full p-0.5 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}

              {filters.type_demande !== 'all' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                  Type: {filters.type_demande}
                  <button
                    onClick={() => onFilterChange('type_demande', 'all')}
                    className="hover:bg-purple-200 rounded-full p-0.5 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}

              {filters.statut !== 'all' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                  Statut: {filters.statut}
                  <button
                    onClick={() => onFilterChange('statut', 'all')}
                    className="hover:bg-green-200 rounded-full p-0.5 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

MessagesSearchBar.displayName = 'MessagesSearchBar';

export default MessagesSearchBar;
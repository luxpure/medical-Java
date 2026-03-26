import React, { useState } from 'react';
import { Search, Filter, X, Download, RotateCcw } from 'lucide-react';

/**
 * Composant barre de filtres pour les factures
 */
const FiltersBar = ({ 
  filters, 
  onFilterChange, 
  onReset, 
  onExport,
  totalResults 
}) => {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const statutOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'payée', label: 'Payée' },
    { value: 'impayée', label: 'Impayée' },
    { value: 'annulée', label: 'Annulée' },
    { value: 'partiellement_payée', label: 'Partiellement payée' },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onFilterChange({ [name]: value }); // Update tous les filtres
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onFilterChange({ page: 1 }); // Force fetch avec la page 1
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
      <div className="flex flex-col lg:flex-row gap-4 mb-4">
        <form onSubmit={handleSearchSubmit} className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleInputChange}
              placeholder="Rechercher par numéro de facture ou référence..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </form>

        <div className="flex gap-2">
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
          >
            <Filter className="w-5 h-5" />
            <span className="hidden sm:inline">Filtres</span>
          </button>
          <button
            onClick={onExport}
            className="flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg"
          >
            <Download className="w-5 h-5" />
            <span className="hidden sm:inline">Exporter</span>
          </button>
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {showAdvancedFilters && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
          {/* Statut */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
            <select
              name="statut"
              value={filters.statut}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              {statutOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          {/* Date début */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date début</label>
            <input
              type="date"
              name="date_debut"
              value={filters.date_debut}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          {/* Date fin */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date fin</label>
            <input
              type="date"
              name="date_fin"
              value={filters.date_fin}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>
      )}

      {totalResults !== undefined && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">{totalResults}</span> facture(s) trouvée(s)
          </p>
        </div>
      )}
    </div>
  );
};

export default FiltersBar;

import React, { memo, useState } from 'react';
import { Filter, Search, X, Calendar } from 'lucide-react';

const ReservationFilters = memo(({ 
  searchTerm, 
  setSearchTerm, 
  filterStatus, 
  setFilterStatus,
  dateDebut,
  setDateDebut,
  dateFin,
  setDateFin,
  onClearFilters,
}) => {
  const [showFilters, setShowFilters] = useState(false);

  const statusOptions = [
    { value: 'Toutes', label: 'Tous les statuts' },
    { value: 'en_attente', label: 'En attente' },
    { value: 'confirmée', label: 'Confirmées' },
    { value: 'check-in', label: 'Check-in' },
    { value: 'check-out', label: 'Check-out' },
    { value: 'annulée', label: 'Annulées' }
  ];

  // Compter les filtres actifs (hors recherche)
  const activeFiltersCount = [
    filterStatus !== 'Toutes' ? 1 : 0,
    dateDebut ? 1 : 0,
    dateFin   ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const hasActiveFilters = searchTerm || activeFiltersCount > 0;

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 mb-6">
      
      {/* ── Ligne principale : Recherche + Filtres + Reset ── */}
      <div className="flex flex-col md:flex-row gap-4">
        
        {/* Recherche */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par client, email ou téléphone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-gray-50/50"
          />
        </div>

        {/* Bouton filtres avancés */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl transition-all
            ${showFilters 
              ? 'bg-blue-50 border-blue-500 text-blue-700' 
              : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
        >
          <Filter className="h-5 w-5" />
          <span className="hidden sm:inline">Filtres</span>
          {activeFiltersCount > 0 && (
            <span className="bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </button>

        {/* Reset */}
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all"
          >
            <X className="h-5 w-5" />
            <span className="hidden sm:inline">Réinitialiser</span>
          </button>
        )}
      </div>

      {/* ── Filtres avancés collapsibles ── */}
      {showFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Statut */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Statut
            </label>
            <div className="flex items-center gap-2 bg-gray-50 px-3 rounded-xl border border-gray-300">
              <Filter className="h-4 w-4 text-gray-500 flex-shrink-0" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full py-2.5 bg-transparent border-0 focus:ring-0 cursor-pointer text-sm"
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Date début */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <Calendar className="inline h-4 w-4 mr-1" />
              Date début (à partir de)
            </label>
            <input
              type="date"
              value={dateDebut}
              onChange={(e) => setDateDebut(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/50 text-sm"
            />
          </div>

          {/* Date fin */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <Calendar className="inline h-4 w-4 mr-1" />
              Date fin (jusqu'au)
            </label>
            <input
              type="date"
              value={dateFin}
              min={dateDebut}
              onChange={(e) => setDateFin(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/50 text-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
});

ReservationFilters.displayName = 'ReservationFilters';
export default ReservationFilters;
// components/ReservationFilters.jsx
import React, { memo } from 'react';
import { Filter, Search } from 'lucide-react';

const ReservationFilters = memo(({ 
  searchTerm, 
  setSearchTerm, 
  filterStatus, 
  setFilterStatus 
}) => {
  const statusOptions = [
    { value: 'Toutes', label: 'Tous les statuts' },
    { value: 'en_attente', label: 'En attente' },
    { value: 'confirmée', label: 'Confirmées' },
    { value: 'check-in', label: 'Check-in' },
    { value: 'check-out', label: 'Check-out' },
    { value: 'annulée', label: 'Annulées' }
  ];

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
        {/* Barre de recherche */}
        <div className="flex-1 w-full lg:max-w-md">
          <div className="relative">
            <Search 
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" 
              size={20} 
            />
            <input
              type="text"
              placeholder="Rechercher par client, email ou téléphone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
            />
          </div>
        </div>
        
        {/* Filtre par statut */}
        <div className="flex items-center space-x-2 bg-gray-50 px-3 rounded-xl min-w-[200px]">
          <Filter className="h-5 w-5 text-gray-500" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-3 bg-transparent border-0 rounded-xl focus:ring-2 focus:ring-blue-500 w-full cursor-pointer"
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
});

ReservationFilters.displayName = 'ReservationFilters';
export default ReservationFilters;
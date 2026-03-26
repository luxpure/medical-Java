// components/NotificationFilters.jsx
import React, { memo } from 'react';
import { Search, Filter } from 'lucide-react';

const NotificationFilters = memo(({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  typeFilter,
  onTypeChange
}) => {
  const statusOptions = [
    { value: 'all', label: 'Tous les statuts' },
    { value: 'unread', label: 'Non lues' },
    { value: 'read', label: 'Lues' }
  ];

  const typeOptions = [
    { value: 'all', label: 'Tous les types' },
    { value: 'reservation_externe', label: 'Réservations externes' },
    { value: 'reservation', label: 'Réservations' },
    { value: 'reservation_confirmée', label: 'Confirmées' },
    { value: 'reservation_annulée', label: 'Annulées' },
    { value: 'paiement', label: 'Paiements' },
    { value: 'success', label: 'Succès' },
    { value: 'warning', label: 'Alertes' },
    { value: 'error', label: 'Erreurs' },
    { value: 'info', label: 'Informations' }
  ];

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 mb-8">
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
              placeholder="Rechercher dans les notifications..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
            />
          </div>
        </div>
        
        {/* Filtres */}
        <div className="flex flex-wrap gap-3">
          {/* Filtre par statut */}
          <div className="relative">
            <Filter 
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" 
              size={18} 
            />
            <select 
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
              className="pl-10 pr-8 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50 appearance-none cursor-pointer"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          
          {/* Filtre par type */}
          <select 
            value={typeFilter}
            onChange={(e) => onTypeChange(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50 cursor-pointer"
          >
            {typeOptions.map(option => (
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

NotificationFilters.displayName = 'NotificationFilters';

export default NotificationFilters;
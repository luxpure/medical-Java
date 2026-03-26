// src/components/hotel/CustomerManagement/components/CustomerFilters/CustomerFilters.jsx
import React, { memo } from 'react';
import { Search, Filter, Calendar, Users } from 'lucide-react';

const CustomerFilters = memo(({
  searchTerm,
  onSearchChange,
  filterValue, 
  onFilterChange,
  dateRange = {},
  onDateRangeChange
}) => {
  // 🔥 Options de filtre pour les clients
  const filterOptions = [
    { value: "all", label: "Tous les clients", icon: Users },
    { value: "active", label: "Clients actifs", icon: Users },
    { value: "upcoming", label: "Arrivées prochaines", icon: Calendar },
    { value: "loyal", label: "Clients fidèles", icon: Users }
  ];

  const getCurrentFilterIcon = () => {
    const currentFilter = filterOptions.find(opt => opt.value === filterValue);
    return currentFilter ? currentFilter.icon : Users;
  };

  const FilterIcon = getCurrentFilterIcon();

  return (
    <div className="bg-white p-6 mb-3 rounded-2xl shadow-sm border border-gray-100 space-y-4 md:space-y-0 md:flex md:items-end md:gap-4">
      {/* 🔥 Barre de recherche */}
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Rechercher un client
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par nom, email, téléphone, ville..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
          />
        </div>
      </div>
      
      {/* 🔥 Filtre par type de client */}
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Type de client
        </label>
        <div className="flex items-center space-x-2 bg-gray-50 px-3 rounded-xl border border-gray-200">
          <FilterIcon className="h-5 w-5 text-gray-500" />
          <select
            value={filterValue}
            onChange={(e) => onFilterChange(e.target.value)}
            className="w-full px-3 py-3 bg-transparent border-0 rounded-xl focus:ring-2 focus:ring-blue-500"
          >
            {filterOptions.map(option => {
              const OptionIcon = option.icon;
              return (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* 🔥 Filtre par date pour les arrivées prochaines */}
      {filterValue === 'upcoming' && (
        <>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date de début
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="date"
                value={dateRange.from || ''}
                onChange={(e) => onDateRangeChange('from', e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
              />
            </div>
          </div>
          
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date de fin
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="date"
                value={dateRange.to || ''}
                onChange={(e) => onDateRangeChange('to', e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
});

CustomerFilters.displayName = 'CustomerFilters';

export default CustomerFilters;
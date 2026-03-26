// components/PaymentFilters.jsx
import React, { memo } from 'react';
import { Search, Filter } from 'lucide-react';

const PaymentFilters = memo(({
  searchTerm,
  onSearchChange,
  statusFilter,
  onFilterChange,
  statutOptions
}) => {
  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Barre de recherche */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par client, référence ou montant..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
          />
        </div>
        
        {/* Filtre par statut */}
        <div className="flex items-center space-x-2 bg-gray-50 px-3 rounded-xl min-w-[200px]">
          <Filter className="h-5 w-5 text-gray-500" />
          <select
            value={statusFilter}
            onChange={(e) => onFilterChange(e.target.value)}
            className="px-3 py-3 bg-transparent border-0 rounded-xl focus:ring-2 focus:ring-blue-500 w-full cursor-pointer"
          >
            {statutOptions.map(option => (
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

PaymentFilters.displayName = 'PaymentFilters';

export default PaymentFilters;
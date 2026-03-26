// hooks/useSearchFilter.js
import { useState, useMemo } from 'react';

export const useSearchFilter = (initialSearch = '', initialFilter = 'all') => {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [filterValue, setFilterValue] = useState(initialFilter);

  const filterData = (data, searchFields = [], filterField = '') => {
    return data.filter(item => {
      // Recherche
      const matchesSearch = !searchTerm || searchFields.some(field =>
        String(item[field] || '').toLowerCase().includes(searchTerm.toLowerCase())
      );

      // Filtre
      const matchesFilter = filterValue === 'all' || item[filterField] === filterValue;

      return matchesSearch && matchesFilter;
    });
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilterValue('all');
  };

  return {
    searchTerm,
    filterValue,
    setSearchTerm,
    setFilterValue,
    filterData,
    resetFilters
  };
};
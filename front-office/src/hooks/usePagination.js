// hooks/usePagination.js
import { useState, useMemo } from 'react';

export const usePagination = (config) => {
  // Support des deux syntaxes
  let initialPage = 1;
  let itemsPerPageValue = 10;
  let items = [];

  // Ancienne syntaxe: usePagination(1, 5)
  if (typeof config === 'number') {
    initialPage = config;
    itemsPerPageValue = arguments[1] || 10;
  } 
  // Nouvelle syntaxe: usePagination({ items: [], itemsPerPage: 12 })
  else if (typeof config === 'object') {
    items = config.items || [];
    itemsPerPageValue = config.itemsPerPage || 10;
    initialPage = config.initialPage || 1;
  }

  const [currentPage, setCurrentPage] = useState(initialPage);
  const [itemsPerPage, setItemsPerPage] = useState(itemsPerPageValue);

  // Calcul du nombre total de pages
  const totalPages = useMemo(() => 
    Math.ceil(items.length / itemsPerPage),
    [items.length, itemsPerPage]
  );

  // Items paginés (méthode moderne)
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return items.slice(startIndex, startIndex + itemsPerPage);
  }, [items, currentPage, itemsPerPage]);

  // Méthode legacy pour compatibilité
  const getPaginatedData = (data) => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return data.slice(indexOfFirstItem, indexOfLastItem);
  };

  const resetPagination = () => setCurrentPage(1);

  return {
    currentPage,
    itemsPerPage,
    totalPages,
    setCurrentPage,
    setItemsPerPage,
    getPaginatedData,      // Pour l'ancien code
    paginatedItems,        // Pour le nouveau code
    resetPagination,
  };
};
import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

/**
 * Composant de pagination
 */
const Pagination = ({ pagination, onPageChange }) => {
  const { current_page, last_page, total, per_page, from, to } = pagination;

  if (!total || total === 0) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxPages = 7;
    
    if (last_page <= maxPages) {
      // Afficher toutes les pages si peu nombreuses
      for (let i = 1; i <= last_page; i++) {
        pages.push(i);
      }
    } else {
      // Afficher une sélection de pages
      if (current_page <= 3) {
        for (let i = 1; i <= 5; i++) pages.push(i);
        pages.push('...');
        pages.push(last_page);
      } else if (current_page >= last_page - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = last_page - 4; i <= last_page; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = current_page - 1; i <= current_page + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(last_page);
      }
    }
    
    return pages;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 mt-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Info */}
        <div className="text-sm text-gray-600">
          Affichage de <span className="font-semibold">{from}</span> à{' '}
          <span className="font-semibold">{to}</span> sur{' '}
          <span className="font-semibold">{total}</span> résultat(s)
        </div>

        {/* Pagination buttons */}
        <div className="flex items-center gap-2">
          {/* First page */}
          <button
            onClick={() => onPageChange(1)}
            disabled={current_page === 1}
            className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            title="Première page"
          >
            <ChevronsLeft className="w-5 h-5 text-gray-600" />
          </button>

          {/* Previous page */}
          <button
            onClick={() => onPageChange(current_page - 1)}
            disabled={current_page === 1}
            className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            title="Page précédente"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>

          {/* Page numbers */}
          <div className="hidden sm:flex items-center gap-1">
            {getPageNumbers().map((page, index) => (
              page === '...' ? (
                <span key={`ellipsis-${index}`} className="px-3 py-2 text-gray-400">
                  ...
                </span>
              ) : (
                <button
                  key={page}
                  onClick={() => onPageChange(page)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    current_page === page
                      ? 'bg-blue-600 text-white'
                      : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              )
            ))}
          </div>

          {/* Mobile page indicator */}
          <div className="sm:hidden px-4 py-2 bg-gray-100 rounded-lg">
            <span className="text-sm font-medium text-gray-700">
              {current_page} / {last_page}
            </span>
          </div>

          {/* Next page */}
          <button
            onClick={() => onPageChange(current_page + 1)}
            disabled={current_page === last_page}
            className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            title="Page suivante"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>

          {/* Last page */}
          <button
            onClick={() => onPageChange(last_page)}
            disabled={current_page === last_page}
            className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            title="Dernière page"
          >
            <ChevronsRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Pagination;

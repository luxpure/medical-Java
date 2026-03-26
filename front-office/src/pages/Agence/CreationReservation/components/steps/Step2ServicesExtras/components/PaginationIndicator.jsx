import React, { memo } from 'react';
import { ChevronRight } from 'lucide-react';

const PaginationIndicator = memo(({ 
  currentPage, 
  totalPages, 
  filteredServices, 
  availableServices, 
  totalServices, 
  selectedCategory,
  hasMorePages,
  onNextPage
}) => {
  return (
    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 
                    rounded-lg border border-gray-200 text-sm text-gray-600">
      <div>
        Affichage de <span className="font-bold text-blue-600">{filteredServices.length}</span> 
        {selectedCategory === 'all' 
          ? ` sur ${availableServices.length} services chargés` 
          : ' services filtrés'
        }
        {selectedCategory === 'all' && availableServices.length < totalServices && (
          <span className="ml-2 text-gray-500">
            ({totalServices - availableServices.length} non chargés)
          </span>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span className="text-gray-500">
          Page {currentPage} sur {totalPages}
        </span>
        {currentPage < totalPages && hasMorePages && onNextPage && (
          <button
            onClick={onNextPage}
            className="flex items-center gap-1 text-blue-600 hover:text-blue-700 transition-colors"
          >
            Page suivante <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
});

PaginationIndicator.displayName = 'PaginationIndicator';

export default PaginationIndicator;
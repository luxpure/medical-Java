import React, { memo } from 'react';

const StatisticsPanel = memo(({ 
  statistics, 
  selectedCategory, 
  availableServices,
  formatCurrency 
}) => {
  const {
    totalAvailable,
    totalSelected,
    selectedTotal,
    insuranceTotal,
    grandTotal,
    categoriesCount
  } = statistics;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <div className="p-5 bg-gray-50 rounded-xl border border-gray-200">
        <div className="text-3xl font-bold text-blue-600">{totalAvailable}</div>
        <div className="text-gray-700 font-medium mt-2">Services disponibles</div>
        <div className="text-sm text-gray-500 mt-1">
          {selectedCategory === 'all' 
            ? `dans ${categoriesCount} catégories`
            : `catégorie ${selectedCategory}`
          }
        </div>
      </div>
      
      <div className="p-5 bg-gray-50 rounded-xl border border-gray-200">
        <div className="text-3xl font-bold text-green-600">{totalSelected}</div>
        <div className="text-gray-700 font-medium mt-2">Services sélectionnés</div>
        <div className="text-sm text-gray-500 mt-1">
          total: {formatCurrency(selectedTotal, 'MAD')}
        </div>
      </div>
      
      <div className="p-5 bg-gray-50 rounded-xl border border-gray-200">
        <div className="text-3xl font-bold text-amber-600">
          {formatCurrency(grandTotal, 'MAD')}
        </div>
        <div className="text-gray-700 font-medium mt-2">Total options</div>
        <div className="text-sm text-gray-500 mt-1">
          extras + assurance
          {insuranceTotal > 0 && (
            <div className="mt-1 text-xs">
              (assurance: {formatCurrency(insuranceTotal, 'MAD')})
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

StatisticsPanel.displayName = 'StatisticsPanel';

export default StatisticsPanel;
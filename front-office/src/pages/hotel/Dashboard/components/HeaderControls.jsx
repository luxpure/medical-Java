import React from 'react';
import { Filter, RefreshCw } from 'lucide-react';
import ReportExport from './ReportExport';
import { useDateFilter } from '../hooks/useDateFilter';

const HeaderControls = ({ onRefresh, refreshing, onPeriodChange }) => {
  const {
    selectedPeriod,
    dateRange,
    handlePeriodChange,
    handleDateRangeChange,
    periodOptions
  } = useDateFilter('mois');

  const handleRefresh = async () => {
    await onRefresh();
  };

  const handlePeriodSelect = (period) => {
    handlePeriodChange(period, onPeriodChange);
  };

  const handleCustomDateChange = (newDateRange) => {
    handleDateRangeChange(newDateRange, onPeriodChange);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900">Tableau de Bord</h1>
            <p className="text-gray-600">Vue d'ensemble des performances de votre hôtel</p>
        </div>
        {/* Filtres de période */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Sélecteur de période */}
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-500" />
            <select
              value={selectedPeriod}
              onChange={(e) => handlePeriodSelect(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {periodOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Dates personnalisées */}
          <div className="flex items-center space-x-2">
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => handleCustomDateChange({ ...dateRange, startDate: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <span className="text-gray-500">à</span>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => handleCustomDateChange({ ...dateRange, endDate: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Boutons d'action */}
        <div className="flex space-x-2">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center space-x-2 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Actualiser</span>
          </button>
          
          <ReportExport 
            dateRange={dateRange}
            selectedPeriod={selectedPeriod}
          />
        </div>
      </div>
    </div>
  );
};

export default React.memo(HeaderControls);
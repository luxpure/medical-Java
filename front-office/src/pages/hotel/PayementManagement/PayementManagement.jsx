// PaymentManagement.jsx
import React, { memo, lazy, Suspense } from 'react';
import { CreditCard, RefreshCw } from 'lucide-react';
import { usePaymentManagement } from './hooks/usePaymentManagement';
import PageHeader from '../../../components/Layout/PageHeader';

// Lazy loading des composants
const PaymentStats = lazy(() => import('./components/PaymentStats'));
const PaymentFilters = lazy(() => import('./components/PaymentFilters'));
const PaymentTable = lazy(() => import('./components/PaymentTableRow'));
const Pagination = lazy(() => import('../../../components/common/UI/Pagination'));

// Fallback de chargement
const LoadingFallback = () => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
    <div className="animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-1/4 mb-6"></div>
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex space-x-4 mb-4">
          <div className="h-12 bg-gray-200 rounded flex-1"></div>
        </div>
      ))}
    </div>
  </div>
);

const PaymentManagement = memo(() => {
  const {
    // Données
    payments,
    paginationInfo,
    stats,
    
    // États
    isLoading,
    isError,
    isDownloading,
    searchTerm,
    statusFilter,
    
    // Options
    statutOptions,
    
    // Handlers
    handleDownloadRecu,
    handleSearch,
    handleFilterChange,
    refetch,
    
    // Pagination
    pagination,
    
    // Utilitaires
    getStatutConfig,
    formatMontant,
    formatDate,
  } = usePaymentManagement();

  return (
    <div className="space-y-6 bg-gray-50 min-h-screen p-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <PageHeader
          title="Gestion des Paiements"
          subtitle="Suivez et gérez tous les paiements de votre établissement"
          icon={<CreditCard className="h-8 w-8 text-blue-600" />}
        />

        {/* Bouton de rafraîchissement */}
        <button
          onClick={() => refetch()}
          disabled={isLoading}
          className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl hover:from-blue-700 hover:to-indigo-800 flex items-center space-x-2 shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50"
        >
          <RefreshCw className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Actualiser</span>
        </button>
      </div>

      {/* Statistiques */}
      <Suspense fallback={
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="p-5 rounded-2xl shadow-sm border border-gray-100 bg-gray-100 animate-pulse h-24"></div>
          ))}
        </div>
      }>
        <PaymentStats 
          stats={stats} 
          formatMontant={formatMontant}
          loading={isLoading} 
        />
      </Suspense>

      {/* Filtres */}
      <Suspense fallback={
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 h-16 animate-pulse"></div>
      }>
        <PaymentFilters
          searchTerm={searchTerm}
          onSearchChange={handleSearch}
          statusFilter={statusFilter}
          onFilterChange={handleFilterChange}
          statutOptions={statutOptions}
        />
      </Suspense>

      {/* Message d'erreur */}
      {isError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-red-800 text-center">
            ❌ Erreur lors du chargement des paiements. Veuillez réessayer.
          </p>
        </div>
      )}

      {/* Tableau */}
      <Suspense fallback={<LoadingFallback />}>
        <PaymentTable
          payments={payments}
          isLoading={isLoading}
          onDownloadRecu={handleDownloadRecu}
          isDownloading={isDownloading}
          getStatutConfig={getStatutConfig}
          formatMontant={formatMontant}
          formatDate={formatDate}
        />
      </Suspense>

      {/* Pagination */}
      {payments.length > 0 && (
        <Suspense fallback={<div className="h-10"></div>}>
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.lastPage}
            onPageChange={pagination.setCurrentPage}
            totalItems={pagination.total}
            itemsPerPage={pagination.perPage}
          />
        </Suspense>
      )}
    </div>
  );
});

PaymentManagement.displayName = 'PaymentManagement';

export default PaymentManagement;
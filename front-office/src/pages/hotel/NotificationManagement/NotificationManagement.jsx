// NotificationManagement.jsx
import React, { memo, lazy, Suspense } from 'react';
import { Bell, Wifi, WifiOff, Download, RefreshCw, CheckCheck } from 'lucide-react';
import useNotificationManagement from './hooks/useNotificationManagement';
import PageHeader from '../../../components/Layout/PageHeader';

// Lazy loading
const NotificationStats = lazy(() => import('./components/NotificationStats'));
const NotificationFilters = lazy(() => import('./components/NotificationFilters'));
const NotificationList = lazy(() => import('./components/NotificationList'));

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

const NotificationManagement = memo(() => {
  const {
    // Données
    notifications,
    paginationInfo,
    stats,
    
    // États
    isLoading,
    isConnected,
    searchTerm,
    statusFilter,
    typeFilter,
    currentPage,
    
    // Handlers
    handleMarkAsRead,
    handleMarkAllAsRead,
    handleDelete,
    handleSearch,
    handleStatusFilter,
    handleTypeFilter,
    handlePageChange,
    handleExport,
    handleRefresh,
    
    // Utilitaires
    getTypeConfig,
    formatDate,
    isNotificationSelected,
    
    // Constantes
    itemsPerPage,
  } = useNotificationManagement();

  const hasFilters = searchTerm || statusFilter !== 'all' || typeFilter !== 'all';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 p-6">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <PageHeader
          title="Gestion des Notifications"
          subtitle={
            <div className="flex items-center gap-3 mt-1">
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${
                isConnected 
                  ? 'bg-green-100 text-green-700 border-green-200' 
                  : 'bg-red-100 text-red-700 border-red-200'
              }`}>
                {isConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
                <span>{isConnected ? 'Connecté en temps réel' : 'Hors ligne'}</span>
              </div>
              <span className="text-sm text-gray-500">
                {notifications.length} notification{notifications.length > 1 ? 's' : ''}
              </span>
            </div>
          }
          icon={<Bell className="w-8 h-8 text-blue-600"/>}
           // Puisqu'on a plusieurs boutons, on les passe dans une div personnalisée
          action={
            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2.5 text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-all shadow-sm"
              >
                <Download size={18} />
                <span className="hidden sm:inline">Exporter</span>
              </button>
              
              <button
                onClick={handleRefresh}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2.5 text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-all shadow-sm disabled:opacity-50"
              >
                <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
                <span className="hidden sm:inline">Actualiser</span>
              </button>

              {stats.unread > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl hover:from-blue-700 hover:to-indigo-800 transition-all shadow-md"
                >
                  <CheckCheck size={18} />
                  <span>Tout marquer comme lu ({stats.unread})</span>
                </button>
              )}
            </div>
          }
          className="mb-8"
        />

        {/* Statistiques */}
        <Suspense fallback={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="p-5 rounded-2xl shadow-sm border border-gray-100 bg-gray-100 animate-pulse h-24"></div>
            ))}
          </div>
        }>
          <NotificationStats stats={stats} loading={isLoading} />
        </Suspense>

        {/* Filtres */}
        <Suspense fallback={
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 h-16 animate-pulse mb-8"></div>
        }>
          <NotificationFilters
            searchTerm={searchTerm}
            onSearchChange={handleSearch}
            statusFilter={statusFilter}
            onStatusChange={handleStatusFilter}
            typeFilter={typeFilter}
            onTypeChange={handleTypeFilter}
          />
        </Suspense>

        {/* Liste des notifications */}
        <Suspense fallback={<LoadingFallback />}>
          {isLoading ? (
            <LoadingFallback />
          ) : (
            <NotificationList
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onDelete={handleDelete}
              getTypeConfig={getTypeConfig}
              formatDate={formatDate}
              isNotificationSelected={isNotificationSelected}
              currentPage={currentPage}
              totalPages={Math.ceil(notifications.length / itemsPerPage)}
              onPageChange={handlePageChange}
              itemsPerPage={itemsPerPage}
              hasFilters={hasFilters}
            />
          )}
        </Suspense>
      </div>
    </div>
  );
});

NotificationManagement.displayName = 'NotificationManagement';

export default NotificationManagement;
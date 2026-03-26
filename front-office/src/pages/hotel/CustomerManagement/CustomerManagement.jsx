// src/components/hotel/CustomerManagement/CustomerManagement.jsx
import React, { useEffect, useState } from 'react';
import { useCustomer } from './hooks/useCustomer'; // 🔹 CORRECTION : Chemin relatif
import CustomerTable from './Components/CustomerTable';
import CustomerFilters from './Components/CustomerFilters';
import StatisticsCards from './Components/StatisticsCards';
import ExportDropdown from './Components/ExportDropdown';
import ClientModal from './Components/ClientModal';
import PageHeader from '../../../components/Layout/PageHeader';
import { Users } from "lucide-react";
import Pagination from '../../../components/common/UI/Pagination';

const CustomerManagement = () => {
  const {
    // Données
    allClients: clients,
    statistics,
    pagination,
    selectedClient,
    
    // États
    loading,
    loadingStats,
    loadingClientDetails,
    error,
    
    // Méthodes principales
    fetchAllClients,
    fetchStatistics,
    searchClients,
    filterByType,
    changePage,
    clearError,
    exportExcel,
    exportPDF,
    openClientModal,
    closeClientModal,
    
    // Utilitaires
    hasClients,
  } = useCustomer();

  const [currentFilters, setCurrentFilters] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);

  // États locaux pour les filtres
  const [localFilters, setLocalFilters] = useState({
    searchTerm: '',
    activeFilter: 'all',
    dateRange: {
      from: new Date().toISOString().split('T')[0],
      to: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }
  });

  // Chargement initial
  useEffect(() => {
    fetchAllClients({}, 1);
    fetchStatistics();
  }, [fetchAllClients, fetchStatistics]);

  // Gestion de la recherche avec debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (localFilters.searchTerm.trim() !== '') {
        searchClients(localFilters.searchTerm, {}, 1);
      } else {
        applyCurrentFilter(1);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [localFilters.searchTerm, searchClients]);

  // Appliquer le filtre actuel
  const applyCurrentFilter = (page = 1) => {
    const { activeFilter, dateRange } = localFilters;
    
    if (activeFilter === 'upcoming') {
      filterByType('upcoming', { 
        from: dateRange.from, 
        to: dateRange.to 
      }, page);
    } else {
      filterByType(activeFilter, {}, page);
    }
    setCurrentFilters({
      type: localFilters.activeFilter,
      search: localFilters.searchTerm,
      from: localFilters.dateRange.from,
      to: localFilters.dateRange.to
    });
  };

  // 🔹 Gestion de la recherche
  const handleSearchChange = (searchTerm) => {
    setLocalFilters(prev => ({
      ...prev,
      searchTerm
    }));
  };

  // 🔹 Gestion du changement de filtre
  const handleFilterChange = (filterValue) => {
    setLocalFilters(prev => ({
      ...prev,
      activeFilter: filterValue
    }));
    
    // Appliquer immédiatement le nouveau filtre
    if (filterValue === 'upcoming') {
      filterByType('upcoming', { 
        from: localFilters.dateRange.from, 
        to: localFilters.dateRange.to 
      }, 1);
    } else {
      filterByType(filterValue, {}, 1);
    }
  };

  // 🔹 Gestion des dates
  const handleDateRangeChange = (field, value) => {
    setLocalFilters(prev => ({
      ...prev,
      dateRange: {
        ...prev.dateRange,
        [field]: value
      }
    }));

    // Si on est déjà sur le filtre "upcoming", on recharge avec les nouvelles dates
    if (localFilters.activeFilter === 'upcoming') {
      filterByType('upcoming', { 
        from: field === 'from' ? value : localFilters.dateRange.from,
        to: field === 'to' ? value : localFilters.dateRange.to
      }, 1);
    }
  };

  // 🔹 Gestion du changement de page
  const handlePageChange = (newPage) => {
    const { activeFilter, dateRange, searchTerm } = localFilters;
    const filters = {};

    if (searchTerm) {
      filters.search = searchTerm;
    }

    if (activeFilter === 'upcoming') {
      filters.from = dateRange.from;
      filters.to = dateRange.to;
    }

    changePage(newPage, { 
      type: activeFilter, 
      ...filters 
    });
  };

  // 🔹 Recharger toutes les données
  const handleRetry = () => {
    fetchAllClients({}, pagination.current_page || 1);
    fetchStatistics();
  };

  // 🔹 Gestion du clic sur un client
  const handleClientClick = async (clientId) => {
    await openClientModal(clientId);
    setIsModalOpen(true);
  };

  // 🔹 Fermer le modal
  const handleCloseModal = () => {
    closeClientModal();
    setIsModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <PageHeader
            title="Gestion des Clients"
            subtitle="Consultez et gérez tous les clients de votre hôtel"
            icon={<Users className="h-8 w-8 text-blue-600" />}
          />
          <ExportDropdown 
            onExportExcel={() => exportExcel(currentFilters)}
            onExportPDF={() => exportPDF(currentFilters)}
          />
        </div>

        {/* Cartes de statistiques */}
        <StatisticsCards 
          statistics={statistics} 
          loadingStats={loadingStats} 
        />

        {/* Filtres */}
        <CustomerFilters
          searchTerm={localFilters.searchTerm}
          onSearchChange={handleSearchChange}
          filterValue={localFilters.activeFilter}
          onFilterChange={handleFilterChange}
          dateRange={localFilters.dateRange}
          onDateRangeChange={handleDateRangeChange}
        />
            <CustomerTable
              clients={clients}
              loading={loading}
              error={error}
              onRetry={handleRetry}
              onClientClick={handleClientClick}
            /> 
         {/* Pagination */}
            {pagination && pagination.last_page > 1 && (
                <Pagination
                  currentPage={pagination.current_page || 1}
                  totalPages={pagination.last_page || 1}
                  totalItems={pagination.total || 0}
                  itemsPerPage={pagination.per_page || 5}
                  onPageChange={handlePageChange}
                />
            )}

        {/* 🔹 MODAL des détails du client */}
        <ClientModal
          client={selectedClient}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          loading={loadingClientDetails}
        />

        {/* Information de mise à jour */}
        {statistics.updated_at && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Dernière mise à jour : {new Date(statistics.updated_at).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerManagement;
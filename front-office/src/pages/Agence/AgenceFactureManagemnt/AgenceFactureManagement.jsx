import React, { useState } from 'react';
import { toast } from "react-toastify";
import { FileText, RefreshCw } from 'lucide-react';

// Hook personnalisé
import { useAgenceFacture } from './hooks/useAgenceFacture';

// Components
import StatisticsCards from './components/StatisticsCards';
import FiltersBar from './components/FiltersBar';
import FactureTable from './components/FactureTable';
import Pagination from './components/Pagination';
import FactureDetailsModal from './components/FactureDetailsModal';

/**
 * Composant principal de gestion des factures agence
 * Page complète avec dashboard, filtres, tableau et modal de détails
 */
const AgenceFactureManagement = () => {
  // Hook personnalisé pour la gestion des factures
  const {
    factures,
    selectedFacture,
    statistics,
    pagination,
    filters,
    loading,
    loadingDetails,
    loadingStats,
    fetchFactures,
    fetchFactureDetails,
    downloadFacturePDF,
    exportFacturesCSV,
    updateFilters,
    resetFilters,
    changePage,
    refresh,
    setSelectedFacture,
  } = useAgenceFacture();

  // State pour le modal
  const [isModalOpen, setIsModalOpen] = useState(false);

  /**
   * Ouvre le modal avec les détails d'une facture
   */
  const handleViewDetails = async (facture) => {
    await fetchFactureDetails(facture.facture_id);
    setIsModalOpen(true);
  };

  /**
   * Ferme le modal
   */
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedFacture(null);
  };

  /**
   * Télécharge le PDF d'une facture
   */
  const handleDownloadPDF = (factureId, factureNumero) => {
    downloadFacturePDF(factureId, factureNumero);
  };

  /**
   * Exporte les factures en CSV
   */
  const handleExport = () => {
    const exportFilters = {
      statut: filters.statut,
      date_debut: filters.date_debut,
      date_fin: filters.date_fin,
    };
    exportFacturesCSV(exportFilters);
  };

  /**
   * Met à jour les filtres
   */
  const handleFilterChange = (newFilters) => {
    updateFilters(newFilters);
  };

  /**
   * Réinitialise les filtres
   */
  const handleResetFilters = () => {
    resetFilters();
  };

  /**
   * Change de page
   */
  const handlePageChange = (page) => {
    changePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Mes Factures
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Gérez et consultez toutes vos factures
                  </p>
                </div>
              </div>
            </div>

            {/* Bouton de rafraîchissement */}
            <button
              onClick={refresh}
              disabled={loading || loadingStats}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-5 h-5 ${(loading || loadingStats) ? 'animate-spin' : ''}`} />
              <span className="font-medium">Actualiser</span>
            </button>
          </div>
        </div>

        {/* Statistiques */}
        <StatisticsCards 
          statistics={statistics} 
          loading={loadingStats} 
        />

        {/* Filtres */}
        <FiltersBar
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
          onExport={handleExport}
          totalResults={pagination.total}
        />

        {/* Tableau des factures */}
        <FactureTable
          factures={factures}
          loading={loading}
          onViewDetails={handleViewDetails}
          onDownloadPDF={handleDownloadPDF}
        />

        {/* Pagination */}
        {!loading && factures.length > 0 && (
          <Pagination
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        )}

        {/* Modal de détails */}
        <FactureDetailsModal
          facture={selectedFacture}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onDownloadPDF={handleDownloadPDF}
        />
      </div>
    </div>
  );
};

export default AgenceFactureManagement;

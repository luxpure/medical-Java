import { useState, useEffect, useCallback } from 'react';
import { FactureAPI } from '../../../../api/Agence/facture.api';
import { toast } from "react-toastify";

/**
 * Hook personnalisé pour la gestion des factures agence
 * Gère le state, les appels API et les erreurs
 */
export const useAgenceFacture = () => {
  // States pour les factures
  const [factures, setFactures] = useState([]);
  const [selectedFacture, setSelectedFacture] = useState(null);
  const [statistics, setStatistics] = useState(null);
  
  // States pour la pagination
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 15,
    total: 0,
    last_page: 1,
  });

  // States pour les filtres
  const [filters, setFilters] = useState({
    statut: '',
    nature: '',
    date_debut: '',
    date_fin: '',
    search: '',
    sort_by: 'date_facture',
    sort_order: 'desc',
    per_page: 15,
    page: 1,
  });

  // States pour le chargement et les erreurs
  const [loading, setLoading] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Récupère la liste des factures
   */
  const fetchFactures = useCallback(async (customFilters = null) => {
    setLoading(true);
    setError(null);

    try {
      const params = customFilters || filters;
      const response = await FactureAPI.getFactures(params);
      if (response.success) {
        setFactures(response.data);
        setPagination(response.pagination);
      }
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des factures');
      toast.error('Impossible de charger les factures');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  /**
   * Récupère les détails d'une facture
   */
  const fetchFactureDetails = async (factureId) => {
    setLoadingDetails(true);
    setError(null);

    try {
      const response = await FactureAPI.getFactureDetails(factureId);

      if (response.success) {
        setSelectedFacture(response.data);
        return response.data;
      }
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des détails');
      toast.error('Impossible de charger les détails de la facture');
    } finally {
      setLoadingDetails(false);
    }
  };

  /**
   * Récupère les statistiques
   */
  const fetchStatistics = useCallback(async (dateFilters = {}) => {
    setLoadingStats(true);

    try {
      const response = await FactureAPI.getStatistiques(dateFilters);

      if (response.success) {
        setStatistics(response.data);
      }
    } catch (err) {
      toast.error('Impossible de charger les statistiques');
    } finally {
      setLoadingStats(false);
    }
  }, []);

  /**
   * Télécharge le PDF d'une facture
   */
  const downloadFacturePDF = async (factureId, factureNumero) => {
    try {
      toast.loading('Téléchargement en cours...');
      await FactureAPI.downloadPDF(factureId);
      toast.dismiss();
      toast.success(`Facture ${factureNumero} téléchargée`);
    } catch (err) {
      toast.dismiss();
      toast.error('Erreur lors du téléchargement');
    }
  };

  /**
   * Exporte les factures en CSV
   */
  const exportFacturesCSV = async (exportFilters = {}) => {
    try {
      toast.loading('Export en cours...');
      await FactureAPI.exportCSV(exportFilters);
      toast.dismiss();
      toast.success('Export CSV réussi');
    } catch (err) {
      toast.dismiss();
      toast.error('Erreur lors de l\'export');
    }
  };

  /**
   * Met à jour les filtres
   */
  // Fonction de mise à jour des filtres
  const updateFilters = (newFilters) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
      page: 1 
    }));
  };

  /**
   * Réinitialise les filtres
   */
  const resetFilters = () => {
    setFilters({
      statut: '',
      nature: '',
      date_debut: '',
      date_fin: '',
      search: '',
      sort_by: 'date_facture',
      sort_order: 'desc',
      per_page: 15,
      page: 1,
    });
  };

  /**
   * Change de page
   */
  const changePage = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  /**
   * Rafraîchit les données
   */
  const refresh = () => {
    fetchFactures();
    fetchStatistics();
  };

  // Charge les factures au montage et quand les filtres changent
  useEffect(() => {
  fetchFactures();
}, [filters]); // Déclenche à chaque changement de n'importe quel filtre



  // Charge les statistiques au montage
  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  return {
    // Data
    factures,
    selectedFacture,
    statistics,
    pagination,
    filters,

    // Loading states
    loading,
    loadingDetails,
    loadingStats,
    error,

    // Actions
    fetchFactures,
    fetchFactureDetails,
    fetchStatistics,
    downloadFacturePDF,
    exportFacturesCSV,
    updateFilters,
    resetFilters,
    changePage,
    refresh,
    setSelectedFacture,
  };
};

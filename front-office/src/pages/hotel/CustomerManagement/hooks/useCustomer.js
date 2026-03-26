// src/hooks/useCustomer.js
import { useState, useCallback, useMemo } from "react";
import { clientsApi } from "../../../../api/hotel/clients.api";

export const useCustomer = () => {
  // États pour les données clients
  const [allClients, setAllClients] = useState([]);
  const [error, setError] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const [loadingClientDetails, setLoadingClientDetails] = useState(false);
  const [loadingAll, setLoadingAll] = useState(false);

  // États pour les statistiques
  const [statistics, setStatistics] = useState({
    total: 0,
    active: 0,
    upcoming: 0,
    loyal: 0,
    total_revenue: 0,
    updated_at: null
  });

  // 🔹 États pour la pagination
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 5,
    total: 0
  });

  const [loadingStats, setLoadingStats] = useState(false);

  //fetchAllClients avec gestion complète de la pagination
const fetchAllClients = useCallback(async (filters = {}, page = 1) => {
  setLoadingAll(true);
  setError(null);
  try {
    const response = await clientsApi.getClients({ ...filters, page });

    // Extraction CORRECTE des données et pagination
    let clientsData = [];
    let paginationData = {};

    // Structure 1: Laravel Paginator standard
    if (response.data && (response.current_page || response.meta)) {
      clientsData = response.data || [];
      paginationData = {
        current_page: response.current_page || response.meta?.current_page || page,
        last_page: response.last_page || response.meta?.last_page || 1,
        per_page: response.per_page || response.meta?.per_page || 5,
        total: response.total || response.meta?.total || 0
      };
    }
    // Structure 2: Réponse directe avec pagination séparée
    else if (response.pagination) {
      clientsData = response.data || response.clients || [];
      paginationData = {
        current_page: response.pagination.current_page || page,
        last_page: response.pagination.last_page || 1,
        per_page: response.pagination.per_page || 5,
        total: response.pagination.total || 0
      };
    }
    // Structure 3: Tableau simple
    else if (Array.isArray(response)) {
      clientsData = response;
      paginationData = {
        current_page: page,
        last_page: Math.ceil(response.length / 5),
        per_page: 5,
        total: response.length
      };
    }
    // Structure 4: Autre format
    else {
      clientsData = response.data || response || [];
      paginationData = {
        current_page: page,
        last_page: 1,
        per_page: 5,
        total: clientsData.length
      };
    }
    setAllClients(clientsData);
    setPagination(paginationData);

  } catch (err) {
    console.error("❌ Erreur fetchAllClients:", err);
    const errorMessage = err.response?.data?.message || 
                         err.message || 
                         "Erreur lors du chargement des clients";
    setError(errorMessage);
    setAllClients([]);
    setPagination({
      current_page: 1,
      last_page: 1,
      per_page: 5,
      total: 0
    });
  } finally {
    setLoadingAll(false);
  }
}, []);

  // 🔹 CORRIGÉ : Méthode pour récupérer les détails d'un client avec retour
  const fetchClientDetails = useCallback(async (clientId) => {
    setLoadingClientDetails(true);
    setError(null);
    try {
      const client = await clientsApi.getClientDetails(clientId);
      setSelectedClient(client);
      return client; // 🔹 IMPORTANT : Retourner les données
    } catch (err) {
      console.error('❌ Erreur fetchClientDetails:', err);
      const errorMessage = err.response?.data?.message || 
                          err.message || 
                          'Erreur lors du chargement des détails du client';
      setError(errorMessage);
      setSelectedClient(null);
      return null; // 🔹 Retourner null en cas d'erreur
    } finally {
      setLoadingClientDetails(false);
    }
  }, []);

  // 🔹 AJOUTÉ : Ouvrir le modal avec les détails du client
  const openClientModal = useCallback(async (clientId) => {
    const clientDetails = await fetchClientDetails(clientId);
    return clientDetails; // Retourne les détails pour utilisation immédiate
  }, [fetchClientDetails]);

  // 🔹 AJOUTÉ : Fermer le modal
  const closeClientModal = useCallback(() => {
    setSelectedClient(null);
  }, []);

  // 🔹 Récupérer les statistiques
  const fetchStatistics = useCallback(async () => {
    setLoadingStats(true);
    try {
      const stats = await clientsApi.getStatistics();
      setStatistics(stats);
    } catch (err) {
      console.error("❌ Erreur fetchStatistics:", err);
      const errorMessage = err.response?.data?.message || 
                           "Erreur lors du chargement des statistiques";
      setError(errorMessage);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  // 🔹 Rechercher des clients avec pagination
  const searchClients = useCallback((searchTerm, filters = {}, page = 1) => {
    fetchAllClients({ ...filters, search: searchTerm }, page);
  }, [fetchAllClients]);

  // 🔹 Filtrer par type de client avec pagination
  const filterByType = useCallback((type, additionalFilters = {}, page = 1) => {
    fetchAllClients({ type, ...additionalFilters }, page);
  }, [fetchAllClients]);

  // 🔹 Changer de page
  const changePage = useCallback((page, filters = {}) => {
    fetchAllClients(filters, page);
  }, [fetchAllClients]);

  // 🔹 Réinitialiser les filtres
  const resetFilters = useCallback(() => {
    fetchAllClients({}, 1);
  }, [fetchAllClients]);

  // 🔹 Effacer les erreurs
  const clearError = useCallback(() => setError(null), []);

  // 🔹 CORRIGÉ : Export Excel avec meilleure gestion d'erreurs
  const exportExcel = useCallback(async (filters = {}) => {
    try {
      const file = await clientsApi.exportExcel(filters);
      if (file) {
        const url = window.URL.createObjectURL(new Blob([file]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `clients-${new Date().toISOString().split('T')[0]}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error("❌ Erreur exportExcel:", err);
      const errorMessage = err.response?.data?.message || 
                          err.message || 
                          "Erreur lors de l'export Excel";
      setError(errorMessage);
      throw err; // 🔹 Propager l'erreur pour la gérer dans le composant
    }
  }, []);

  // 🔹 CORRIGÉ : Export PDF avec meilleure gestion d'erreurs
  const exportPDF = useCallback(async (filters = {}) => {
    try {
      const file = await clientsApi.exportPDF(filters);
      if (file) {
        const url = window.URL.createObjectURL(new Blob([file]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `clients-${new Date().toISOString().split('T')[0]}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error("❌ Erreur exportPDF:", err);
      const errorMessage = err.response?.data?.message || 
                          err.message || 
                          "Erreur lors de l'export PDF";
      setError(errorMessage);
      throw err; // 🔹 Propager l'erreur pour la gérer dans le composant
    }
  }, []);

  // 🔹 Calculer les métriques dérivées
  const derivedMetrics = useMemo(() => {
    const totalRevenue = allClients.reduce((sum, client) => sum + (client.total_depense || 0), 0);
    const avgReservations = allClients.length > 0 
      ? (allClients.reduce((sum, client) => sum + (client.nb_reservations || 0), 0) / allClients.length).toFixed(1)
      : 0;
    const avgSpending = allClients.length > 0 
      ? (totalRevenue / allClients.length).toFixed(0)
      : 0;

    return {
      total_revenue_current: totalRevenue,
      avg_reservations: avgReservations,
      avg_spending: avgSpending,
      clients_count: allClients.length,
    };
  }, [allClients]);

  return {
    // === DONNÉES ===
    allClients,
    statistics,
    metrics: derivedMetrics,
    pagination,
    selectedClient, // 🔹 AJOUTÉ : Client sélectionné pour le modal

    // === ÉTATS ===
    loading: loadingAll,
    loadingStats,
    loadingClientDetails, // 🔹 AJOUTÉ : État de chargement des détails
    error,

    // === MÉTHODES PRINCIPALES ===
    fetchAllClients,
    fetchClientDetails,
    fetchStatistics,
    searchClients,
    filterByType,
    changePage,
    resetFilters,
    clearError,
    exportExcel,
    exportPDF,
    openClientModal,  // 🔹 AJOUTÉ : Pour ouvrir le modal
    closeClientModal, // 🔹 AJOUTÉ : Pour fermer le modal

    // === MÉTHODES UTILITAIRES ===
    hasClients: allClients.length > 0,
    hasError: !!error,
    isEmpty: allClients.length === 0 && !loadingAll,
    hasSelectedClient: !!selectedClient // 🔹 AJOUTÉ : Vérifier si un client est sélectionné
  };
};
// hooks/useServices.js

import { useState, useCallback } from "react";
import { toast } from "react-toastify";
import { serviceAndExtrasHotel } from "../../../../api/hotel/serviceAndExtrasHotel.api";

/**
 * Hook pour la gestion des services hôteliers
 * Gère : CRUD services, catégories, disponibilités, statistiques
 */
export const useServices = () => {
  // ==================== STATES ====================
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 15,
    total: 0,
    last_page: 1,
  });

  // ==================== CRUD SERVICES ====================

  /**
   * Charger la liste des services
   */
  const loadServices = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await serviceAndExtrasHotel.getServices(filters);
      
      const servicesData = response.data?.data || response.data || [];
      const paginationData = {
        current_page: response.data?.current_page || 1,
        per_page: response.data?.per_page || 15,
        total: response.data?.total || servicesData.length,
        last_page: response.data?.last_page || 1,
      };
      
      setServices(Array.isArray(servicesData) ? servicesData : []);
      setPagination(paginationData);
      
      return servicesData;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur lors du chargement des services";
      setError(errorMsg);
      toast.error(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Créer un nouveau service
   */
  const createService = useCallback(async (formData) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.createService(formData);
      toast.success("Service créé avec succès !");
      
      await loadServices();
      return response.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur lors de la création";
      toast.error(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadServices]);

  /**
   * Mettre à jour un service
   */
  const updateService = useCallback(async (serviceId, formData) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.updateService(serviceId, formData);
      toast.success("Service mis à jour avec succès !");
      
      await loadServices();
      return response.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur lors de la mise à jour";
      toast.error(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadServices]);

  /**
   * Supprimer un service
   */
  const deleteService = useCallback(async (serviceId) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.deleteService(serviceId);
      toast.success("Service supprimé avec succès !");
      
      await loadServices();
      return response.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur lors de la suppression";
      toast.error(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadServices]);

  /**
   * Charger les détails d'un service
   */
  const loadServiceDetails = useCallback(async (serviceId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await serviceAndExtrasHotel.getServiceDetails(serviceId);
      setSelectedService(response.data);
      return response.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur lors du chargement du service";
      setError(errorMsg);
      toast.error(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== ACTIONS RAPIDES ====================

  /**
   * Activer/Désactiver un service
   */
  const toggleStatus = useCallback(async (serviceId) => {
    try {
      const response = await serviceAndExtrasHotel.toggleStatus(serviceId);
      toast.success(response.message || "Statut modifié");
      
      await loadServices();
      return response.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur lors du changement de statut";
      toast.error(errorMsg);
      throw err;
    }
  }, [loadServices]);

  /**
   * Marquer comme populaire
   */
  const togglePopular = useCallback(async (serviceId) => {
    try {
      const response = await serviceAndExtrasHotel.togglePopular(serviceId);
      toast.success(response.message || "Popularité modifiée");
      
      await loadServices();
      return response.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur";
      toast.error(errorMsg);
      throw err;
    }
  }, [loadServices]);

  // ==================== CATÉGORIES ====================

  /**
   * Charger les catégories
   */
  const loadCategories = useCallback(async () => {
    try {
      const response = await serviceAndExtrasHotel.getCategories();
      setCategories(response.data || response);
      return response.data || response;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur lors du chargement des catégories";
      toast.error(errorMsg);
      throw err;
    }
  }, []);

  /**
   * Services populaires
   */
  const loadPopularServices = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.getPopularServices(params);
      return response.data || response;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur lors du chargement des services populaires";
      toast.error(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== DISPONIBILITÉS ====================

  /**
   * Charger les créneaux disponibles
   */
  const loadAvailableSlots = useCallback(async (serviceId, date) => {
    setLoading(true);
    setError(null);
    try {
      const response = await serviceAndExtrasHotel.getAvailableSlots(serviceId, date);
      setAvailableSlots(response.data?.slots || response.slots || []);
      return response.data || response;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur lors du chargement des créneaux";
      setError(errorMsg);
      toast.error(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Vérifier les conflits
   */
  const checkConflicts = useCallback(async (serviceId, data) => {
    try {
      const response = await serviceAndExtrasHotel.checkConflicts(serviceId, data);
      return response.data || response;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur lors de la vérification";
      toast.error(errorMsg);
      throw err;
    }
  }, []);

  // ==================== STATISTIQUES ====================

  /**
   * Charger les statistiques d'un service
   */
  const loadStatistics = useCallback(async (serviceId, filters = {}) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.getServiceStatistics(serviceId, filters);
      setStatistics(response.data || response);
      return response.data || response;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur lors du chargement des statistiques";
      toast.error(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== RETURN ====================

  return {
    // States
    services,
    categories,
    selectedService,
    availableSlots,
    statistics,
    loading,
    error,
    pagination,
    
    // CRUD
    loadServices,
    createService,
    updateService,
    deleteService,
    loadServiceDetails,
    
    // Actions
    toggleStatus,
    togglePopular,
    
    // Catégories
    loadCategories,
    loadPopularServices,
    
    // Disponibilités
    loadAvailableSlots,
    checkConflicts,
    
    // Statistiques
    loadStatistics,
    
    // Setters
    setSelectedService,
    setPagination,
  };
};

export default useServices;
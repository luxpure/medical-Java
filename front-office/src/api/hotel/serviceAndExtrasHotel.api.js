// api/hotel/servicehotel.api.js

import api from "../axios.config";
import { HOTEL_ENDPOINTS } from "../../utils/constants/api.endpoints";

/**
 * API pour la gestion des services hôteliers (Spa, Restaurant, etc.)
 */
export const serviceAndExtrasHotel = {
  // ==================== SERVICES Management ====================
  
  /**
   * Liste des services avec filtres
   */
  getServices: async (params = {}) => {
    console.log("🌐 Params envoyés à l'API:", params);
    const response = await api.get(HOTEL_ENDPOINTS.SERVICES.LIST, { params });
    console.log("📦 Réponse brute API:", response.data);
    return response.data;
  },

  /**
   * Créer un service
   */
  createService: async (serviceData) => {
    console.log("🌐 serviceData envoyés à l'API:", serviceData);
    const response = await api.post(HOTEL_ENDPOINTS.SERVICES.CREATE, serviceData);
    console.log("🌐 Réponse l'API:", response);
    return response.data;
  },

  /**
   * Mettre à jour un service
   */
  updateService: async (serviceId, serviceData) => {
    console.log("🔄 Mise à jour service:", serviceId, serviceData);
    const response = await api.post(HOTEL_ENDPOINTS.SERVICES.UPDATE(serviceId), serviceData);
    return response.data;
  },

  /**
   * Supprimer un service
   */
  deleteService: async (serviceId) => {
    console.log("🗑️ Suppression service:", serviceId);
    const response = await api.delete(HOTEL_ENDPOINTS.SERVICES.DELETE(serviceId));
    return response.data;
  },

  /**
   * Activer/Désactiver un service
   */
  toggleStatus: async (serviceId) => {
    const response = await api.post(HOTEL_ENDPOINTS.SERVICES.TOGGLE_STATUS(serviceId));
    return response.data;
  },

  /**
   * Marquer comme populaire
   */
  togglePopular: async (serviceId) => {
    const response = await api.post(HOTEL_ENDPOINTS.SERVICES.TOGGLE_POPULAR(serviceId));
    return response.data;
  },

  /**
   * Détails d'un service
   */
  getServiceDetails: async (serviceId) => {
    const response = await api.get(HOTEL_ENDPOINTS.SERVICES.DETAIL(serviceId));
    return response.data;
  },

  /**
   * Catégories de services
   */
  getCategories: async () => {
    const response = await api.get(HOTEL_ENDPOINTS.SERVICES.CATEGORIES);
    console.log('Categories:', response);
    return response.data;
  },

  /**
   * Services populaires
   */
  getPopularServices: async (params = {}) => {
    const response = await api.get(HOTEL_ENDPOINTS.SERVICES.POPULAR, { params });
    console.log('Popular services:', response);
    return response.data;
  },

  /**
   * Créneaux disponibles pour un service
   */
  getAvailableSlots: async (serviceId, date) => {
    console.log('date',date);
    const response = await api.get(HOTEL_ENDPOINTS.SERVICES.AVAILABLE_SLOTS(serviceId), {
      params: { date }
    });
    return response.data;
  },

  /**
   * Vérifier les conflits de réservation
   */
  checkConflicts: async (serviceId, data) => {
    const response = await api.post(HOTEL_ENDPOINTS.SERVICES.CHECK_CONFLICTS(serviceId), data);
    return response.data;
  },

  /**
   * Statistiques d'un service
   */
  getServiceStatistics: async (serviceId, params = {}) => {
    const response = await api.get(HOTEL_ENDPOINTS.SERVICES.STATISTICS(serviceId), { params });
    return response.data;
  },

  // ==================== RÉSERVATIONS ====================
  
  /**
   * Liste des réservations
   */
  getReservations: async (params = {}) => {
    const response = await api.get(HOTEL_ENDPOINTS.RESERVATION_SERVICES.LIST, { params });
    return response.data;
  },

  /**
   * Récupérer les réservations d'hebergement actives
   */
  getActiveReservations: async () => {
    const response = await api.get(HOTEL_ENDPOINTS.RESERVATION_SERVICES.ACTIVE_RESERVATION);
    console.log('responce:',response);
    return response.data;
  },

  /**
   * Créer une réservation
   */
  createReservation: async (data) => {
    const response = await api.post(HOTEL_ENDPOINTS.RESERVATION_SERVICES.CREATE, data);
    return response.data;
  },

  /**
   * Détails d'une réservation
   */
  getReservationDetails: async (reservationId) => {
    const response = await api.get(HOTEL_ENDPOINTS.RESERVATION_SERVICES.DETAIL(reservationId));
    return response.data;
  },

  // ✅ NOUVEAU : Démarrer un service
  startReservation: async (reservationId) => {
    const response = await api.post(HOTEL_ENDPOINTS.RESERVATION_SERVICES.START(reservationId));
    return response.data;
  },

  // ✅ NOUVEAU : Clôturer un service
  closeReservation: async (reservationId) => {
    const response = await api.post(HOTEL_ENDPOINTS.RESERVATION_SERVICES.CLOSE(reservationId));
    return response.data;
  },

  /**
   * Confirmer une réservation
   */
  confirmReservation: async (reservationId) => {
    const response = await api.post(HOTEL_ENDPOINTS.RESERVATION_SERVICES.CONFIRM(reservationId));
    return response.data;
  },

  /**
   * Annuler une réservation
   */
  cancelReservation: async (reservationId, data = {}) => {
    const response = await api.post(HOTEL_ENDPOINTS.RESERVATION_SERVICES.CANCEL(reservationId), data);
    return response.data;
  },

  /**
   * Compléter une réservation
   */
  completeReservation: async (reservationId) => {
    const response = await api.post(HOTEL_ENDPOINTS.RESERVATION_SERVICES.COMPLETE(reservationId));
    return response.data;
  },

  /**
   * Mettre à jour le paiement
   */
  updatePayment: async (reservationId, paymentData) => {
    const response = await api.post(HOTEL_ENDPOINTS.RESERVATION_SERVICES.UPDATE_PAYMENT(reservationId), paymentData);
    return response.data;
  },

  /**
   * Appliquer une réduction
   */
  applyDiscount: async (reservationId, discountData) => {
    const response = await api.post(HOTEL_ENDPOINTS.RESERVATION_SERVICES.APPLY_DISCOUNT(reservationId), discountData);
    return response.data;
  },

  /**
 * ✅ TEMPORAIRE : Liste du personnel
 * À remplacer par votre vrai endpoint quand le module Staff sera développé
 
getAvailableStaff: async () => {
  // Mock temporaire
  return {
    data: [
      { id: 1, name: 'Mohammed Alami', role: 'Masseur', is_available: true },
      { id: 2, name: 'Fatima Zahra', role: 'Esthéticienne', is_available: true },
      { id: 3, name: 'Hassan Benani', role: 'Serveur', is_available: false },
      { id: 4, name: 'Amina Idrissi', role: 'Réceptionniste', is_available: true },
    ]
  };
  
  // Plus tard, remplacer par :
  // const response = await api.get('/hotel/staff/available');
  // return response.data;
},*/

  /**
   *  Assigner du personnel
  
  assignStaff: async (reservationId, staffData) => {
    const response = await api.post(HOTEL_ENDPOINTS.RESERVATION_SERVICES.ASSIGN_STAFF(reservationId), staffData);
    return response.data;
  }, */


/**
 * ✅ Paiement direct d'un service
 */
payerService: async (reservationServiceId, data) => {
  const response = await api.post(
    `/hotel/reservation-services/${reservationServiceId}/payer`,
    data
  );
  return response.data;
},

/**
 * ✅ Facturer à la chambre
 */
factureALaChambre: async (reservationServiceId) => {
  const response = await api.post(
    `/hotel/reservation-services/${reservationServiceId}/facturer-chambre`
  );
  return response.data;
},

/**
 * ✅ Télécharger la facture d'un service
 */
downloadFactureService: async (reservationServiceId) => {
  const response = await api.get(
    `/hotel/reservation-services/${reservationServiceId}/facture/download`,
    { responseType: 'blob' }
  );

  const blob = new Blob([response.data], { type: 'application/pdf' });
  const url  = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  link.href     = url;
  link.download = `Facture-Service-${reservationServiceId}.pdf`;
  link.click();
  
  window.URL.revokeObjectURL(url);
  return true;
},

  /**
   * Historique d'une réservation
   */
  getReservationHistory: async (reservationId) => {
    const response = await api.get(HOTEL_ENDPOINTS.RESERVATION_SERVICES.HISTORY(reservationId));
    return response.data;
  },


};
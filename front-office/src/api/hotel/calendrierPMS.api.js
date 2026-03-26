// src/api/hotel/calendrierpms.api.js
import api from "../axios.config";
import { HOTEL_ENDPOINTS } from "../../utils/constants/api.endpoints";

/**
 * 📅 calendrierPMSApi
 * 
 * Module pour interagir avec l'API du Calendrier PMS
 */
export const calendrierPMSApi = {

  /**
   * 🏨 Récupérer les types de chambres avec disponibilités
   * @param {Object} params - { date_debut, date_fin }
   * @returns {Promise<Object>} { success, data }
   */
  getRoomTypes: async (params = {}) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.GET_ROOMTYPES_PMS);
      return resp.data;
    } catch (error) {
      throw error;
    }
  },

    /**
     * 🏠 Récupérer les chambres d'un type spécifique
     * @param {Object} params - { type_filter, date_debut, date_fin }
     * @returns {Promise<Object>} { success, data }
     */
    getChambres: async (params = {}) => {
    try {
        const resp = await api.get(HOTEL_ENDPOINTS.GET_CHAMBERS_PMS, { params });
        return resp.data;
    } catch (error) {
        console.error("Erreur getChambres:", error);
        throw error;
    }
    },

  /**
   * 📋 Récupérer les réservations pour le calendrier
   * @param {Object} params - { date_debut, date_fin, type_filter }
   * @returns {Promise<Object>} { success, data }
   */
  getReservations: async (params) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.GET_RESERVATION_PMS, { params });
      console.log('responce reservations :',resp);
      return resp.data;
    } catch (error) {
      console.error("Erreur getReservations:", error);
      throw error;
    }
  },

  /**
   * 🆕 Créer une nouvelle réservation
   * @param {Object} data - Données de la réservation
   * @returns {Promise<Object>} { success, message, data }
   */
  createReservation: async (data) => {
    try {
      console.log('data envoyer au back :',data);
      const resp = await api.post(HOTEL_ENDPOINTS.CREATE_RESERVATION_PMS, data);
      return resp.data;
    } catch (error) {
      console.error("Erreur createReservation:", error);
      throw error;
    }
  },

  /**
   * 👥 Rechercher des clients existants
   * @param {string} search - Terme de recherche
   * @returns {Promise<Object>} { success, data }
   */
  searchClients: async (search) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.SEARCH_CLIENT_PMS, {
        params: { search }
      });
      return resp.data;
    } catch (error) {
      console.error("Erreur searchClients:", error);
      throw error;
    }
  },

};
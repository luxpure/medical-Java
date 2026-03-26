import api from "../axios.config";
import { AGENCY_ENDPOINTS } from "../../utils/constants/api.endpoints";

/**
 * 🏨 API de gestion des réservations
 */
export const ReservationAPI = {
  /**
   * 🔥 CRÉER UNE RÉSERVATION COMPLÈTE
   * POST /api/v1/reservations/create
   * 
   * @param {Object} data - Données complètes de la réservation
   * @returns {Promise} Réservation créée avec ID
   */
  createReservation: async (data) => {
    try {
      const response = await api.post(AGENCY_ENDPOINTS.CREATE_RESERVATION, data, {
        headers: {
          'Content-Type': 'application/json',
          'X-Payment-Verification': data.payment?.payment_intent_id,
        },
      });
      return response.data;

    } catch (error) {
      throw error.response?.data || { 
        error: 'Erreur de création', 
        message: error.message 
      };
    }
  }
};

export default ReservationAPI;
import api from "../axios.config";
import { BOOKING_ENGINE_ENDPOINTS} from "../../utils/constants/api.endpoints";

export const BookingEngineAPI = {
  /**
   * 🔥 DÉTAILS HÔTEL
   */
  getHotelDetails: async (hotelSlug, searchParams) => {
    try {
      const response = await api.get(BOOKING_ENGINE_ENDPOINTS.HOTEL_SEARCH(hotelSlug), { 
        params: searchParams 
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * 🔥 CRÉER RÉSERVATION (Site web public)
   */
  createReservation: async (reservationData) => {
    try {
      const response = await api.post(
        BOOKING_ENGINE_ENDPOINTS.CREATE_RESERVATION,
        reservationData
      );
      return response.data;
    } catch (error) {
      console.error('❌ Erreur création réservation:', error.response?.data || error);
      throw error.response?.data || error;
    }
  },

};
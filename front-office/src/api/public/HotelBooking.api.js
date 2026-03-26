import api from "../axios.config";
import { BOOKING_ENGINE_ENDPOINTS } from "../../utils/constants/api.endpoints";

export const HotelBooking = {
  // Pour le chargement initial de la page booking
  getHotelBasicInfo: async (slug) => {
    try {
      const response = await api.get(BOOKING_ENGINE_ENDPOINTS.HOTEL_BASIC_INFO(slug));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Pour la recherche avec dates dans le booking engine
  getHotelDetails: async (slug, searchParams) => {
    try {
      const response = await api.get(BOOKING_ENGINE_ENDPOINTS.HOTEL_SEARCH(slug), {
        params: searchParams
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Pour vérification rapide de disponibilité
  checkAvailability: async (data) => {
    try {
      const response = await api.post(BOOKING_ENGINE_ENDPOINTS.QUICK_AVAILABILITY_CHECK, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};
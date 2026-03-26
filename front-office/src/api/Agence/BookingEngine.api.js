import api from "../axios.config";
import {AGENCY_ENDPOINTS} from "../../utils/constants/api.endpoints";

export const BookingEngineAPI = {
  /**
   * 🔥 RECHERCHE D'HÔTELS
   */
  searchHotels: async (searchData) => {
    try {
      const resp = await api.post(AGENCY_ENDPOINTS.SEARCH_HOTELS, searchData);
      return resp.data;
    } catch (err) {
      throw err;
    }
  },

  /**
   * 🔥 DÉTAILS HÔTEL
   */
  getHotelDetails: async (hotelSlug, searchParams) => {
    try {
      const response = await api.get(AGENCY_ENDPOINTS.HOTEL_DETAILS(hotelSlug), { 
        params: searchParams 
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * 🔥 SERVICES D’UN HÔTEL
   */
getHotelServices: async (hotelId, page = 1, filters = {}) => {
  try {
    const params = { page, per_page: 6, ...filters }; // 6 par page comme backend
    const { data } = await api.get(AGENCY_ENDPOINTS.HOTEL_SERVICES(hotelId), { params });
    return data; // contient services + pagination
  } catch (error) {
    throw error.response?.data || error;
  }
},

};
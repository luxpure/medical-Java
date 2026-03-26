import api from "../axios.config";
import { AGENCY_ENDPOINTS } from "../../utils/constants/api.endpoints";

export const ClientAPI = {
  /**
   * 🔥 RECHERCHE RAPIDE DE CLIENTS
   * GET /agence/clients/search?term=Jean&sortBy=recent
   */
  quickSearch: async (term, options = {}) => {
    try {
      const params = {
        term,
        ...options // sortBy, nationalite, hasLoyalty, etc.
      };

      const response = await api.get(AGENCY_ENDPOINTS.QUICK_SEARCH, { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  /**
   * 🔥 RÉCUPÉRER LES CLIENTS RÉCENTS
   * GET /agence/clients/recent?limit=10
   */
  getRecentClients: async (limit = 10) => {
    try {
      const response = await api.get(AGENCY_ENDPOINTS.GETRECENT_CLIENTS, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default ClientAPI;
// src/api/clients.api.js
import api from "../axios.config";
import { HOTEL_ENDPOINTS } from "../../utils/constants/api.endpoints";

export const clientsApi = {
  // 🔹 Liste paginée avec filtres par type
  getClients: async (params = {}) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.LIST, { params });
      console.log('data:',resp.data);
      return resp.data;
    } catch (error) {
      console.error('Erreur getClients:', error.response?.data || error.message);
      throw error;
    }
  },

  getClientDetails: async (clientId) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.DETAILS(clientId));
      return resp.data.data;
    } catch (error) {
      console.error('Erreur getClientDetails:', error.response?.data || error.message);
      throw error;
    }
  },

  // 🔹 Statistiques des clients
  getStatistics: async () => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.STATISTICS);
      return resp.data.data || resp.data;
    } catch (error) {
      console.error('Erreur getStatistics:', error.response?.data || error.message);
      throw error;
    }
  },

    // 🔹 Export Excel
  exportExcel: async (params = {}) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.EXPORT_EXCEL, {
        params,
        responseType: 'blob', // Important pour télécharger le fichier
      });
      return resp.data;
    } catch (error) {
      console.error('Erreur exportExcel:', error.response?.data || error.message);
      throw error;
    }
  },

  // 🔹 Export PDF
  exportPDF: async (params = {}) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.EXPORT_PDF, {
        params,
        responseType: 'blob', // Important pour télécharger le fichier
      });
      return resp.data;
    } catch (error) {
      console.error('Erreur exportPDF:', error.response?.data || error.message);
      throw error;
    }
  },
};
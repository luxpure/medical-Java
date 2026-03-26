// src/api/reports.api.js
import api from "../axios.config";
import { HOTEL_ENDPOINTS } from "../../utils/constants/api.endpoints";
import { saveAs } from "file-saver";


/**
 * reportsApi
 * 
 * Module pour interagir avec l'API des rapports de l'hôtel :
 * summary, details et export PDF.
 */
export const reportsApi = {

  /**
   * 🔹 Récupérer le résumé des rapports
   * @param {Object} params Paramètres optionnels (ex: start, end)
   * @returns {Promise<Object>} Données du résumé des rapports
   */
  getSummary: async (params = {}) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.REPORTS_SUMMARY, { params });
      return resp.data;
    } catch (error) {
      console.error("Erreur getSummary:", error);
      throw error;
    }
  },

  /**
   * 🔹 Récupérer les détails paginés des rapports
   * @param {Object} params Paramètres optionnels (ex: start, end, page, per_page, search)
   * @returns {Promise<Object>} Données détaillées avec pagination
   */
  getDetails: async (params = {}) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.REPORTS_DETAILS, { params });
      return resp.data;
    } catch (error) {
      console.error("Erreur getDetails:", error);
      throw error;
    }
  },

   /**
   * 🔹 Récupérer les données pour les graphiques
   * @param {Object} params Paramètres optionnels (ex: preset, start, end)
   * @returns {Promise<Object>} Données pour les graphiques (occupation/revenus et canaux)
   */
  getChartsData: async (params = {}) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.STATISTICS_CHARTS, { params });
      return resp.data;
    } catch (error) {
      console.error("Erreur getChartsData:", error);
      throw error;
    }
  },

  /**
   * 🔹 Récupérer les réservations récentes
   * @param {Object} params Paramètres optionnels (ex: limit)
   * @returns {Promise<Object>} Liste des réservations récentes
   */
  getRecentReservations: async (params = {}) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.RECENT_RESERVATIONS, { params });
      return resp.data;
    } catch (error) {
      console.error("Erreur getRecentReservations:", error);
      throw error;
    }
  },

  /**
   * 🔹 Exporter un rapport en PDF
   * @param {Object} params Paramètres start et end pour filtrer le rapport
   * @returns {Promise<boolean>} True si le téléchargement a réussi
   */
  exportReportPdf: async (params = {}) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.REPORTS_EXPORT, {
        params,
        responseType: "blob",
        withCredentials: true,
      });

      const blob = new Blob([resp.data], { type: "application/pdf" });
      saveAs(blob, `Report-${params.start || "unknown"}-${params.end || "unknown"}.pdf`);
      return true;
    } catch (error) {
      console.error("Erreur exportPdf:", error);
      throw error;
    }
  },



};

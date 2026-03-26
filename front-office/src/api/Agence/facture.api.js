
import api from '../axios.config';
import { FACTURE_ENDPOINTS } from '../../utils/constants/api.endpoints';

export const FactureAPI = {

 /**
   * Récupère la liste des factures avec filtres et pagination
   * @param {Object} params - Paramètres de filtrage
   * @param {string} params.statut - Statut de la facture (payée, impayée, annulée)
   * @param {string} params.nature - Nature (provisoire, finale)
   * @param {string} params.date_debut - Date de début (YYYY-MM-DD)
   * @param {string} params.date_fin - Date de fin (YYYY-MM-DD)
   * @param {string} params.search - Recherche par numéro ou référence
   * @param {string} params.sort_by - Champ de tri (default: date_facture)
   * @param {string} params.sort_order - Ordre de tri (asc, desc)
   * @param {number} params.per_page - Nombre par page (default: 15)
   * @param {number} params.page - Numéro de page
   * @returns {Promise} Liste des factures avec pagination
   */
  getFactures: async (params = {}) => {
    try {
      const response = await api.get(FACTURE_ENDPOINTS.LIST_FACTURE_AGENCE, { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupère les détails d'une facture spécifique
   * @param {number} factureId - ID de la facture
   * @returns {Promise} Détails de la facture
   */
  getFactureDetails: async (factureId) => {
    try {
      const response = await api.get(FACTURE_ENDPOINTS.DETAILS_FACTURE_AGENCE(factureId));
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupère les statistiques du dashboard
   * @param {Object} params - Paramètres optionnels
   * @param {string} params.date_debut - Date de début
   * @param {string} params.date_fin - Date de fin
   * @returns {Promise} Statistiques
   */
  getStatistiques: async (params = {}) => {
    try {
      const response = await api.get(FACTURE_ENDPOINTS.STATS_FACTURE_AGENCE, { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Télécharge le PDF d'une facture
   * @param {number} factureId - ID de la facture
   * @returns {Promise} Blob du fichier PDF
   */
  downloadPDF: async (factureId) => {
    try {
      const response = await api.get(FACTURE_ENDPOINTS.DOWNLOAD_PDF_FACTURE_AGENCE(factureId), {
        responseType: 'blob',
      });
      
      // Créer un lien de téléchargement
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `facture_${factureId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return { success: true };
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Exporte les factures en CSV
   * @param {Object} params - Paramètres de filtrage
   * @param {string} params.statut - Filtrer par statut
   * @param {string} params.date_debut - Date de début
   * @param {string} params.date_fin - Date de fin
   * @returns {Promise} Fichier CSV
   */
  exportCSV: async (params = {}) => {
    try {
      const response = await api.get(FACTURE_ENDPOINTS.EXPORT_CSV_FACTURE_AGENCE, {
        params,
        responseType: 'blob',
      });
      
      // Créer un lien de téléchargement
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `factures_export_${new Date().getTime()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return { success: true };
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },















  /**
   * Télécharger une facture PDF
   * @param {number} factureId - ID de la facture
   * @returns {Promise<Blob>} - Fichier PDF
   */
  downloadFacture: async (factureId) => {
    try {
      const response = await api.get(
        FACTURE_ENDPOINTS.DOWNLOAD(factureId),
        {
          responseType: 'blob', // Important pour recevoir un fichier
        }
      );

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Régénérer le PDF d'une facture
   * @param {number} factureId - ID de la facture
   * @returns {Promise<Object>} - { success, pdf_url }
   */
  regenerateFacture: async (factureId) => {
    try {
      const response = await api.post(
        FACTURE_ENDPOINTS.REGENERATE(factureId)
      );

      return response.data;
    } catch (error) {
      throw error;
    }
  },
}
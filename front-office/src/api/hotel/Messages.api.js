import api from "../axios.config";
import { HOTEL_ENDPOINTS } from "../../utils/constants/api.endpoints";

/**
 * 📨 API pour la gestion des messages de contact de l'hôtel
 */
export const MessagesHotelAPI = {
  /**
   * 📋 Récupérer la liste des messages avec pagination et filtres
   * @param {Object} params - Paramètres de filtrage
   * @param {string} params.type_demande - Type de demande (information, reservation, etc.)
   * @param {string} params.statut - Statut (non_lu, lu, traite, archive)
   * @param {string} params.date_debut - Date de début
   * @param {string} params.date_fin - Date de fin
   * @param {string} params.search - Terme de recherche
   * @param {number} params.per_page - Nombre d'items par page
   * @param {number} params.page - Numéro de page
   */
  getMessages: async (params = {}) => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.LIST_MESSAGES, { params });
      return response.data;
    } catch (error) {
      console.error('❌ Erreur getMessages:', error.response?.data || error);
      throw error.response?.data || error;
    }
  },

  /**
   * 📊 Récupérer les statistiques des messages
   */
  getStats: async () => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.STATS_MESSAGES);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur getStats:', error.response?.data || error);
      throw error.response?.data || error;
    }
  },

  /**
   * 📄 Récupérer les détails d'un message spécifique
   * @param {number} messageId - ID du message
   */
  getMessageDetails: async (messageId) => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.DETAILS_MESSAGE(messageId));
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur getMessageDetails (${messageId}):`, error.response?.data || error);
      throw error.response?.data || error;
    }
  },

  /**
   * ✅ Marquer un message comme lu
   * @param {number} messageId - ID du message
   */
  markAsRead: async (messageId) => {
    try {
      const response = await api.patch(HOTEL_ENDPOINTS.MARK_MESSAGE_AS_READ(messageId));
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur markAsRead (${messageId}):`, error.response?.data || error);
      throw error.response?.data || error;
    }
  },

  /**
   * ✅ Marquer plusieurs messages comme lus
   * @param {number[]} messageIds - Tableau des IDs des messages
   */
  markMultipleAsRead: async (messageIds) => {
    try {
      const response = await api.post(HOTEL_ENDPOINTS.MARK_ALL_MESSAGE_READ, {
        message_ids: messageIds
      });
      return response.data;
    } catch (error) {
      console.error('❌ Erreur markMultipleAsRead:', error.response?.data || error);
      throw error.response?.data || error;
    }
  },

  /**
   * 🔄 Mettre à jour le statut d'un message
   * @param {number} messageId - ID du message
   * @param {string} statut - Nouveau statut (non_lu, lu, traite, archive)
   */
  updateStatus: async (messageId, statut) => {
    try {
      const response = await api.patch(HOTEL_ENDPOINTS.UPDATE_STATUT_MESSAGE(messageId), {
        statut
      });
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur updateStatus (${messageId}):`, error.response?.data || error);
      throw error.response?.data || error;
    }
  },

  /**
   * 🗑️ Supprimer (archiver) un message
   * @param {number} messageId - ID du message
   */
  deleteMessage: async (messageId) => {
    try {
      const response = await api.delete(HOTEL_ENDPOINTS.DELETE_MESSAGE(messageId));
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur deleteMessage (${messageId}):`, error.response?.data || error);
      throw error.response?.data || error;
    }
  },

  /**
   * 📥 Exporter les messages en CSV
   */
  exportToCSV: async () => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.EXPORT_MESSAGES, {
        responseType: 'blob' // Important pour télécharger le fichier
      });
      
      // Créer un lien de téléchargement
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `messages_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return { success: true, message: 'Export réussi' };
    } catch (error) {
      console.error('❌ Erreur exportToCSV:', error.response?.data || error);
      throw error.response?.data || error;
    }
  },

  /**
   * Répondre à un message
   * @param {number} messageId - ID du message
   * @param {string} reponse - Texte de la réponse
   */
  repondreMessage: async (messageId, reponse) => {
    try {
      const response = await api.post(HOTEL_ENDPOINTS.REPONDRE_MESSAGE(messageId), {
        reponse
      });
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur repondreMessage (${messageId}):`, error.response?.data || error);
      throw error.response?.data || error;
    }
  }
};
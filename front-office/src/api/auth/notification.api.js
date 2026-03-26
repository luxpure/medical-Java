// src/api/auth/notification.api.js
import api from "../axios.config";
import { NOTIFICATION_ENDPOINTS } from "../../utils/constants/api.endpoints";

// ==================== HELPERS ====================
const handleApiError = (error, context) => {
  throw error;
};

const extractData = (response) => response.data;

// ==================== NOTIFICATIONS API ====================
export const notificationsApi = {
  
  /**
   * 📋 Liste des notifications avec filtres
   */
  getNotifications: async (params = {}) => {
    try {
      // Nettoyer les paramètres undefined
      const cleanParams = Object.entries(params).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          acc[key] = value;
        }
        return acc;
      }, {});

      const response = await api.get(NOTIFICATION_ENDPOINTS.LIST, { 
        params: cleanParams 
      });
      
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'getNotifications');
    }
  },

  /**
   * 📊 Statistiques des notifications
   */
  getStats: async () => {
    try {
      const response = await api.get(NOTIFICATION_ENDPOINTS.STATS);
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'getStats');
    }
  },

  /**
   * ✅ Marquer une notification comme lue
   */
  markAsRead: async (notificationId) => {
    try {
      const response = await api.post(
        NOTIFICATION_ENDPOINTS.MARK_AS_READ(notificationId)
      );
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'markAsRead');
    }
  },

  /**
   * ✅ Marquer toutes comme lues
   */
  markAllAsRead: async () => {
    try {
      const response = await api.post(NOTIFICATION_ENDPOINTS.MARK_ALL_READ);
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'markAllAsRead');
    }
  },

  /**
   * 🗑️ Supprimer une notification
   */
  deleteNotification: async (notificationId) => {
    try {
      const response = await api.delete(
        NOTIFICATION_ENDPOINTS.DELETE(notificationId)
      );
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'deleteNotification');
    }
  },

  /**
   * ✨ Créer une notification (admin)
   */
  createNotification: async (data) => {
    try {
      const response = await api.post(NOTIFICATION_ENDPOINTS.CREATE, data);
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'createNotification');
    }
  },
};

// Export des méthodes individuelles pour compatibilité
export const fetchNotifications = notificationsApi.getNotifications;
export const fetchNotificationStats = notificationsApi.getStats;
export const markNotificationAsRead = notificationsApi.markAsRead;
export const markAllNotificationsAsRead = notificationsApi.markAllAsRead;
export const deleteNotification = notificationsApi.deleteNotification;
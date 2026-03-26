// src/api/hotel/rooms.api.js
import api from "../axios.config";
import { HOTEL_ENDPOINTS } from "../../utils/constants/api.endpoints";

// ==================== CONFIGURATION ====================
const MULTIPART_CONFIG = {
  headers: { 'Content-Type': 'multipart/form-data' }
};

const BLOB_CONFIG = {
  responseType: 'blob'
};

// ==================== HELPERS ====================
const handleApiError = (error, context) => {
  console.error(`Erreur ${context}:`, error);
  throw error;
};

const extractData = (response) => response.data;

// ==================== ROOMS API ====================
export const roomsApi = {
  // ==================== CHAMBRES ====================
  
  /**
   * 📋 Liste des chambres
   */
  getRooms: async () => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.ROOMS);
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'getRooms');
    }
  },

  /**
   * 👁️ Détails d'une chambre
   */
  getRoomById: async (id) => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.ROOM_DETAIL(id));
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'getRoomById');
    }
  },

  /**
   * ✨ Créer une chambre
   */
  createRoom: async (data) => {
    try {
      const response = await api.post(
        HOTEL_ENDPOINTS.ROOMS, 
        data, 
        MULTIPART_CONFIG
      );
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'createRoom');
    }
  },

  /**
   * ✏️ Mettre à jour une chambre
   */
  updateRoom: async (id, data) => {
    try {
      if (data instanceof FormData) {
        // Simuler PUT avec POST + _method
        data.append('_method', 'PUT');
        
        const response = await api.post(
          HOTEL_ENDPOINTS.ROOM_DETAIL(id),
          data,
          MULTIPART_CONFIG
        );
        return extractData(response);
      } else {
        // Requête JSON standard
        const response = await api.put(HOTEL_ENDPOINTS.ROOM_DETAIL(id), data);
        return extractData(response);
      }
    } catch (error) {
      handleApiError(error, 'updateRoom');
    }
  },

  /**
   * 🗑️ Supprimer une chambre
   */
  deleteRoom: async (id) => {
    try {
      const response = await api.delete(HOTEL_ENDPOINTS.ROOM_DETAIL(id));
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'deleteRoom');
    }
  },

  // ==================== TYPES & ÉQUIPEMENTS ====================
  
  /**
   * 🏷️ Types de chambres
   */
  getRoomTypes: async () => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.ROOM_TYPES);
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'getRoomTypes');
    }
  },

  /**
   * ⚡ Équipements
   */
  getRoomEquipments: async () => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.ROOM_EQUIPMENTS);
      return response.data.equipements || extractData(response);
    } catch (error) {
      handleApiError(error, 'getRoomEquipments');
    }
  },

  // ==================== EXPORTS ====================
  
  /**
   * 📊 Export Excel
   */
  exportRoomsExcel: async (filters = {}) => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.EXPORT_ROOM_EXCEL, {
        params: filters,
        ...BLOB_CONFIG
      });
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'exportRoomsExcel');
    }
  },

  /**
   * 📄 Export PDF
   */
  exportRoomsPdf: async (filters = {}) => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.EXPORT_ROOM_PDF, {
        params: filters,
        ...BLOB_CONFIG
      });
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'exportRoomsPdf');
    }
  },

  // ==================== TYPES DE CHAMBRES (GESTION) ====================
  
  /**
   * 📊 Statistiques des types
   */
  getRoomTypesStats: async () => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.ROOM_TYPE_STATS);
      return response.data.data || extractData(response);
    } catch (error) {
      handleApiError(error, 'getRoomTypesStats');
    }
  },

  /**
   * 📋 Liste des types de chambres
   */
  getRoomTypesListe: async () => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.ROOM_TYPE_LIST);
      return response.data.data || extractData(response);
    } catch (error) {
      handleApiError(error, 'getRoomTypesListe');
    }
  },

  /**
   * 👁️ Détails d'un type
   */
  getRoomTypeById: async (id) => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.ROOM_TYPE_DETAIL(id));
      return response.data.data || extractData(response);
    } catch (error) {
      handleApiError(error, 'getRoomTypeById');
    }
  },

  /**
   * ✨ Créer un type
   */
  createRoomType: async (data) => {
    try {
      const response = await api.post(
        HOTEL_ENDPOINTS.ROOM_TYPE_STORE,
        data,
        MULTIPART_CONFIG
      );
      return response.data.data || extractData(response);
    } catch (error) {
      handleApiError(error, 'createRoomType');
    }
  },

  /**
   * ✏️ Mettre à jour un type
   */
  updateRoomType: async (id, data) => {
    try {
      const response = await api.post(
        HOTEL_ENDPOINTS.ROOM_TYPE_UPDATE(id),
        data,
        MULTIPART_CONFIG
      );
      return response.data.data || extractData(response);
    } catch (error) {
      handleApiError(error, 'updateRoomType');
    }
  },

  /**
   * 🗑️ Supprimer un type
   */
  deleteRoomType: async (id) => {
    try {
      const response = await api.delete(HOTEL_ENDPOINTS.ROOM_TYPE_DESTROY(id));
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'deleteRoomType');
    }
  },
};
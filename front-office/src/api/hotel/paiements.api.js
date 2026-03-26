// src/api/hotel/paiements.api.js
import api from "../axios.config";
import { HOTEL_ENDPOINTS } from "../../utils/constants/api.endpoints";
import { saveAs } from "file-saver";

// ==================== CONFIGURATION ====================
const BLOB_CONFIG = {
  responseType: "blob",
};

// ==================== HELPERS ====================
const handleApiError = (error, context) => {
  console.error(`Erreur ${context}:`, error);
  throw error;
};

const extractData = (response) => response.data;

// ==================== PAIEMENTS API ====================
export const paiementsApi = {
  
  /**
   * 📋 Récupérer la liste des paiements
   */
  getPayments: async (params = {}) => {
    try {
      // Nettoyer les paramètres undefined
      const cleanParams = Object.entries(params).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          acc[key] = value;
        }
        return acc;
      }, {});

      const response = await api.get(HOTEL_ENDPOINTS.PAYMENTS_LISTE, { 
        params: cleanParams 
      });
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'getPayments');
    }
  },

  /**
   * 👁️ Détails d'un paiement
   */
  getPaymentById: async (paiementId) => {
    try {
      const response = await api.get(
        HOTEL_ENDPOINTS.PAYMENT_DETAIL(paiementId)
      );
      
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'getPaymentById');
    }
  },

  /**
   * 📊 Statistiques des paiements
   */
  getPaymentStats: async () => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.PAYMENTS_STATS);
      
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'getPaymentStats');
    }
  },

  /**
   * ✨ Créer un paiement manuel
   */ 
  addPaiement: async (factureId, data) => {
    try {
      const response = await api.post(
        HOTEL_ENDPOINTS.ADD_PAIEMENT(factureId),
        data
      );
      
      return extractData(response);
    } catch (error) {
      handleApiError(error, 'createManualPayment');
    }
  },

  /**
   * 📄 Télécharger le reçu PDF
   */
  downloadRecuPaiement: async (paiementId) => {
    try {
      const response = await api.get(
        HOTEL_ENDPOINTS.DOWNLOAD_RECIPT(paiementId),
        BLOB_CONFIG
      );

      // Générer un nom de fichier avec timestamp
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `Recu-${paiementId}-${timestamp}.pdf`;

      // Créer et télécharger le blob
      const blob = new Blob([response.data], { type: "application/pdf" });
      saveAs(blob, filename);

      return true;
    } catch (error) {
      handleApiError(error, 'downloadRecuPaiement');
    }
  },
};
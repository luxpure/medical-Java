// src/api/factures.api.js
import api from "../axios.config";
import { HOTEL_ENDPOINTS } from "../../utils/constants/api.endpoints";
import { saveAs } from "file-saver";

/**
 * facturesApi
 * 
 * Module pour interagir avec l'API des factures d'hôtel
 * : liste, résumé, téléchargement et envoi par email.
 */
export const facturesApi = {

  /**
   * 🔹 Récupérer la liste des factures
   * @param {Object} params Paramètres optionnels pour filtrage/pagination
   * @returns {Promise<Object>} Données paginées des factures
   */
  getFactures: async (params = {}) => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.FACTURES_LISTE, { params });
      return resp.data;
    } catch (error) {
      console.error("Erreur getFactures:", error);
      throw error;
    }
  },

  /**
   * 🔹 Récupérer le résumé des factures
   * @returns {Promise<Object>} Données de résumé
   */
  getFacturesSummary: async () => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.FACTURES_SUMMARY);
      return resp.data;
    } catch (error) {
      console.error("Erreur getFacturesSummary:", error);
      throw error;
    }
  },

  /**
   * 🔹 Télécharger la facture PDF par nature (provisoire/finale)
   * @param {number|string} reservationId ID de la réservation
   * @param {string} nature Nature de la facture (ex: "provisoire" ou "finale")
   * @returns {Promise<boolean>} True si téléchargement réussi
   */
 downloadFactureByReservation: async (reservationId) => {
    try {
      const response = await api.get(HOTEL_ENDPOINTS.DOWNLOAD_FACTURE_BY_RESERVATION(reservationId), {
        responseType: "blob",
        withCredentials: true,
      });
      // Génération du PDF et téléchargement automatique
      const blob = new Blob([response.data], { type: "application/pdf" });
      saveAs(blob, `Facture-${reservationId}.pdf`);
      return true;
    } catch (error) {
      console.error("Erreur downloadFactureByReservation:", error);
      throw error;
    }
  },
  /**
   * 🔹 Envoyer une facture par email
   * @param {number|string} factureId ID de la facture
   * @returns {Promise<Object>} Réponse du serveur
   */
  sendFactureEmail: async (factureId) => {
    try {
      const resp = await api.post(HOTEL_ENDPOINTS.SEND_FACTURE_EMAIL(factureId));
      return resp.data;
    } catch (error) {
      console.error("Erreur sendFactureEmail:", error);
      throw error;
    }
  },
  /**
 * ✅ NOUVEAU : Télécharger la facture d'un service
 */
downloadFactureService: async (reservationServiceId) => {
  try {
    const response = await api.get(
      `/hotel/reservation-services/${reservationServiceId}/facture/download`,
      { responseType: "blob" }
    );

    const blob = new Blob([response.data], { type: "application/pdf" });
    saveAs(blob, `Facture-Service-${reservationServiceId}.pdf`);
    return true;
  } catch (error) {
    console.error("Erreur downloadFactureService:", error);
    throw error;
  }
},

};

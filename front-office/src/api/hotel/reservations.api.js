// src/api/reservations.api.js
import api from "../axios.config";
import { HOTEL_ENDPOINTS } from "../../utils/constants/api.endpoints";
import { saveAs } from "file-saver";

/**
 * reservationsApi
 * 
 * Module pour interagir avec l'API des réservations et extras d'hôtel.
 */
export const reservationsApi = {

  /**
   * 🔹 Récupérer la liste des chambres disponibles pour réservation interne
   * @param {URLSearchParams} searchParams - Paramètres de recherche
   * @returns {Promise<Object>} { success, data, message }
   */
  getAvailableChambresIntern: async (searchParams) => {
    try {
      // ✅ CORRECTION: Convertir URLSearchParams en query string
      const queryString = searchParams.toString();
      const resp = await api.get(`${HOTEL_ENDPOINTS.AVAILABLE_CHAMBRE}?${queryString}`);
      return resp.data; // Retourne { success, data, message }
    } catch (error) {
      console.error("Erreur getAvailableChambresIntern:", error);
      throw error;
    }
  },

  /**
   * 🔹 Récupérer toutes les réservations
   * @returns {Promise<Array>} Liste des réservations
   */
  getReservationsInterne: async (params = {}) => {
  try {
    const resp = await api.get(HOTEL_ENDPOINTS.RESERVATIONS, { 
      params: {
        page: params.page || 1,
        per_page: params.per_page || 5,
        status: params.status,    // ✅ Déjà présent
        search: params.search,    // ✅ Déjà présent
        ...params
      }
    });
    return resp.data;
  } catch (error) {
    throw error;
  }
},

  /**
   * 🔹 Ajouter une nouvelle réservation
   * @param {Object} data Données de réservation
   * @returns {Promise<Object>} Réservation créée
   */
  addReservationIntern: async (data) => {
    try {
      const resp = await api.post(HOTEL_ENDPOINTS.RESERVATIONS, data, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return resp.data;
    } catch (error) {
      console.error("Erreur addReservation:", error);
      throw error;
    }
  },

  /**
 * 🔹 Enregistrer un paiement pour une réservation
 * @param {number|string} reservationId ID de la réservation
 * @param {number} montant Montant à payer
 * @returns {Promise<Object>} Réservation mise à jour
 */
enregistrerPaiement: async (reservationId, montant) => {
  try {
    const resp = await api.post(HOTEL_ENDPOINTS.PAYE_RESERVATION(reservationId),{ montant });
    return resp.data;
  } catch (error) {
    console.error("Erreur enregistrerPaiement:", error);
    throw error;
  }
},

  /**
   * 🔹 Mettre à jour une réservation
   * @param {number|string} id ID de la réservation
   * @param {Object} data Données à mettre à jour
   * @returns {Promise<Object>} Réservation mise à jour
   */
  updateReservation: async (id, data) => {
    try {
      const resp = await api.put(HOTEL_ENDPOINTS.UPDATE_RESERVATION(id), data);
      return resp.data;
    } catch (error) {
      console.error("Erreur updateReservation:", error);
      throw error;
    }
  },

  /**
   * 🔹 Changer le statut d'une réservation
   * @param {number|string} id ID de la réservation
   * @param {string} statut Nouveau statut
   * @returns {Promise<Object>} Réservation mise à jour
   */
  updateReservationStatus: async (id, statut) => {
    try {
      const resp = await api.patch(HOTEL_ENDPOINTS.UPDATE_RESERVATION_STATUS(id), { statut });
      return resp.data;
    } catch (error) {
      console.error("Erreur updateReservationStatus:", error);
      throw error;
    }
  },

  /**
   * 🔹 Ajouter des extras à une réservation
   * @param {number|string} reservationId ID de la réservation
   * @param {Object} extras Détails des extras
   * @returns {Promise<Object>} Réservation avec extras
   */
  addExtras: async (reservationId, extras) => {
    try {
      const resp = await api.post(HOTEL_ENDPOINTS.ADD_EXTRAS(reservationId), extras);
      return resp.data;
    } catch (error) {
      console.error("Erreur addExtras:", error);
      throw error;
    }
  },

  /**
   * 🔹 Télécharger la facture PDF d'une réservation
   * @param {number|string} reservationId ID de la réservation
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

};

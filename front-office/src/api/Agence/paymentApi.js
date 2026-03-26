import api from "../axios.config";
import { PAYMENT_ENDPOINTS } from "../../utils/constants/api.endpoints";

/**
 * 💳 API de gestion des paiements Stripe
 */
export const PaymentAPI = {
  /**
   * 🔥 CRÉER UN PAYMENT INTENT
   * POST /api/v1/payment/create-intent
   * 
   * @param {Object} data - Données de la réservation et du client
   * @returns {Promise} { client_secret, payment_intent_id, amount }
   */
  createPaymentIntent: async (data) => {
    try {
      const response = await api.post(PAYMENT_ENDPOINTS.CREATE_INTENT, {
        reservation: {
          chambre_id: data.chambre_id,
          date_debut: data.date_debut,
          date_fin: data.date_fin,
          montant_ttc: data.montant_ttc,
          code_pays: data.code_pays || 'MA',
          idAgence: data.idAgence,
          services: data.services || [],
        },
        client: {
          email: data.client_email,
          nom: data.client_nom,
        },
      }, {
        headers: {
          'X-Idempotency-Key': data.idempotency_key || `idem_${Date.now()}_${Math.random()}`,
        },
      });
      return response.data;

    } catch (error) {
      throw error.response?.data || { 
        error: 'Erreur de connexion', 
        message: error.message 
      };
    }
  },

  /**
   * 🔍 VÉRIFIER UN PAYMENT INTENT
   * GET /api/v1/payment/verify/{paymentIntentId}
   * 
   * @param {string} paymentIntentId - ID du Payment Intent
   * @returns {Promise} Détails du paiement
   */
  verifyPaymentIntent: async (paymentIntentId) => {
    try {
      const response = await api.get(
        PAYMENT_ENDPOINTS.VERIFY_INTENT(paymentIntentId)
      );
      return response.data;

    } catch (error) {
      throw error.response?.data || { 
        error: 'Erreur de vérification', 
        message: error.message 
      };
    }
  },
};

export default PaymentAPI;
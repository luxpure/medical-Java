// src/api/Public/bookingPayment.api.js

import api from "../axios.config";

/**
 * 💳 API de gestion des paiements pour le Booking Engine (B2C)
 * ✅ STRUCTURE IDENTIQUE à PaymentAPI (agence)
 */
export const BookingPaymentAPI = {
  /**
   * 🔥 CRÉER UN PAYMENT INTENT pour client B2C
   * POST /api/booking/payment/create-intent
   * 
   * ✅ Utilise la MÊME structure que l'agence
   * 
   * @param {Object} data - Données de la réservation
   * @returns {Promise} { success, client_secret, payment_intent_id, amount }
   */
  createPaymentIntent: async (data) => {
    try {
      const response = await api.post('/booking/payment/create-intent', {
        // Montant en centimes
        amount: Math.round(data.amount * 100),
        currency: data.currency || 'mad',
        
        // Client
        customer_email: data.customer_email,
        customer_name: data.customer_name,
        
        // Réservation
        chambre_id: data.chambre_id,
        date_debut: data.date_debut,
        date_fin: data.date_fin,
        
        // Services
        services: data.services || [],
        
        // Metadata
        metadata: {
          booking_engine: true,
          customer_phone: data.customer_phone,
          customer_country: data.customer_country,
          room_id: data.chambre_id,
          check_in: data.date_debut,
          check_out: data.date_fin,
        },
      }, {
        // ✅ Idempotency Key dans les headers (COMME L'AGENCE)
        headers: {
          'X-Idempotency-Key': data.idempotency_key || `b2c_${Date.now()}_${Math.random()}`,
        },
      });      
      // ✅ Retourner la même structure que l'agence
      return response.data;

    } catch (error) {
      console.error('❌ Erreur création Payment Intent B2C:', error.response?.data || error);
      throw error.response?.data || { 
        error: 'Erreur de connexion', 
        message: error.message 
      };
    }
  },

  /**
   * 🔍 VÉRIFIER UN PAYMENT INTENT
   * GET /api/booking/payment/status/{paymentIntentId}
   * 
   * ✅ IDENTIQUE à l'agence
   * 
   * @param {string} paymentIntentId - ID du Payment Intent
   * @returns {Promise} Détails du paiement
   */
  verifyPaymentIntent: async (paymentIntentId) => {
    try {
      const response = await api.get(`/booking/payment/status/${paymentIntentId}`);
      return response.data;

    } catch (error) {
      console.error('❌ Erreur vérification Payment Intent B2C:', error.response?.data || error);
      throw error.response?.data || { 
        error: 'Erreur de vérification', 
        message: error.message 
      };
    }
  },
};

export default BookingPaymentAPI;
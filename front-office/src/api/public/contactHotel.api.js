import api from "../axios.config";
import { BOOKING_ENGINE_ENDPOINTS } from "../../utils/constants/api.endpoints";

export const ContactHotelAPI = {
  /**
   * 🔥 ENVOYER UN MESSAGE À L'HÔTEL
   */
  sendMessage: async (contactData) => {
    try {
      const payload = {
        nom: contactData.name,
        email: contactData.email,
        telephone: contactData.phone || '',
        hotel_id: contactData.hotel_id,
        type_demande: contactData.subject,
        sujet: contactData.sujet,
        message: contactData.message,
        date_arrivee: contactData.checkIn || null,
        date_depart: contactData.checkOut || null,
        nombre_personnes: contactData.guests || null,
        recaptcha_token: contactData.recaptcha_token // ✅ Changé ici
      };

      const response = await api.post(BOOKING_ENGINE_ENDPOINTS.CONTACT_HOTEL, payload);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur envoi message:', error.response?.data || error);
      throw error.response?.data || error;
    }
  },
};
import api from '../axios.config';

/**
 * API Facture Client (Booking Engine)
 */
export const FactureClientAPI = {

  /**
   * Télécharger une facture PDF
   * @param {number} factureId
   * @returns {Promise<Blob>}
   */
  async downloadFacture(factureId) {
    if (!factureId) {
      throw new Error('factureId est requis');
    }

    const response = await api.get(
      `/booking/factures/${factureId}/download`,
      {
        responseType: 'blob',
      }
    );

    return response.data; // Blob PDF
  },

};

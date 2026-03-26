import api from "../axios.config";
import {AGENCY_ENDPOINTS} from "../../utils/constants/api.endpoints";

export const agenceApi = {
validateStep: async (data, step) => {
    const response = await api.post(`/agence/validate-step/${step}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  completeInfo: async (formData) => {
    const response = await api.post(AGENCY_ENDPOINTS.COMPLET_INFO, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getAgenceInfo: async () => {
    const response = await api.get(AGENCY_ENDPOINTS.AGENCE_INFOS);
    return response.data.data;
  },

  updateAgenceInfo: async (data) => {
    try {
      
      // Utiliser FormData si il y a un fichier
      const formData = new FormData();
      let hasFile = false;

      Object.keys(data).forEach(key => {
        if (key === 'logo' && data[key] instanceof File) {
          formData.append('logo', data[key]);
          hasFile = true;
        } else if (key === 'remove_logo') {
          formData.append('remove_logo', data[key] ? '1' : '0');
        } else {
          formData.append(key, data[key]);
        }
      });

      const config = {
        headers: {
          'Content-Type': hasFile ? 'multipart/form-data' : 'application/json',
        },
      };

      const response = hasFile 
        ? await api.put(AGENCY_ENDPOINTS.UPDATE_AGENCE_INFO, formData, config)
        : await api.put(AGENCY_ENDPOINTS.UPDATE_AGENCE_INFO, data, config);
      return response.data.data;

    } catch (error) {      
      const errorMessage = error.response?.data?.message 
        || error.message 
        || 'Erreur lors de la mise à jour des données';
      
      throw new Error(errorMessage);
    }
  },
};
// src/api/hotelInfo.api.js
import api from "../axios.config";
import { HOTEL_ENDPOINTS } from "../../utils/constants/api.endpoints";

/**
 * hotelInfoApi - Service API pour gérer les informations d'hôtel
 * Optimisé pour performance : caching, gestion d'erreurs, code lisible
 */
export const hotelInfoApi = {
  getEquipements: async () => {
    try {
      const cached = sessionStorage.getItem("equipements");
      if (cached) return JSON.parse(cached);

      const resp = await api.get(HOTEL_ENDPOINTS.HOTEL_EQUIPEMENTS);
      sessionStorage.setItem("equipements", JSON.stringify(resp.data));
      return resp.data;
    } catch (err) {
      console.error("Erreur getEquipements:", err);
      return [];
    }
  },

  getServices: async () => {
    try {
      const cached = sessionStorage.getItem("services");
      if (cached) return JSON.parse(cached);

      const resp = await api.get(HOTEL_ENDPOINTS.HOTEL_SERVICES);
      sessionStorage.setItem("services", JSON.stringify(resp.data));
      return resp.data;
    } catch (err) {
      console.error("Erreur getServices:", err);
      return [];
    }
  },

  getHotelInfo: async () => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.INFO);
      return resp.data;
    } catch (err) {
      console.error("Erreur getHotelInfo:", err);
      return null;
    }
  },

  completeHotelInfo: async (data) => {
    try {
      const resp = await api.post(HOTEL_ENDPOINTS.COMPLETE_INFO, data);
      return resp.data;
    } catch (err) {
      console.error("Erreur completeHotelInfo:", err);
      return null;
    }
  },

  updateHotelInfo: async (data) => {
    try {
      // ✅ AMÉLIORATION : Préparer les données pour les nouveaux champs
      const preparedData = prepareHotelData(data);
      
      if (preparedData instanceof FormData) {
        // Ajouter _method pour simuler PUT
        preparedData.append('_method', 'patch');
        
        const resp = await api.post(HOTEL_ENDPOINTS.UPDATE_INFO, preparedData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          }
        });
        return resp.data;
      } else {
        const resp = await api.post(HOTEL_ENDPOINTS.UPDATE_INFO, preparedData);
        return resp.data;
      }
    } catch (err) {
      console.error("Erreur updateHotelInfo:", err);
      return null;
    }
  },

  uploadPhoto: async (file, onUploadProgress) => {
    try {
      const formData = new FormData();
      formData.append("photo", file);

      const resp = await api.post(HOTEL_ENDPOINTS.UPLOAD_PHOTO, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress,
      });
      return resp.data;
    } catch (err) {
      console.error("Erreur uploadPhoto:", err);
      return null;
    }
  },

  deletePhoto: async (photoId) => {
    try {
      const resp = await api.delete(HOTEL_ENDPOINTS.DELETE_PHOTO(photoId));
      return resp.data;
    } catch (err) {
      console.error("Erreur deletePhoto:", err);
      return null;
    }
  },

  // ✅ NOUVELLE MÉTHODE : Récupérer les statistiques de complétion
  getCompletionStats: async () => {
    try {
      const resp = await api.get(HOTEL_ENDPOINTS.COMPLETION_STATS);
      return resp.data;
    } catch (err) {
      console.error("Erreur getCompletionStats:", err);
      return null;
    }
  }
};

// ✅ FONCTION UTILITAIRE : Préparer les données pour l'API
const prepareHotelData = (data) => {
  // Si c'est déjà un FormData (avec fichiers), on l'utilise directement
  if (data instanceof FormData) {
    return data;
  }

  // ✅ PRÉPARATION DES NOUVEAUX CHAMPS
  const preparedData = { ...data };

  // Nettoyer les champs vides
  const fieldsToClean = [
    'raison_sociale', 'registre_commerce', 'identifiant_fiscal', 'numero_tva',
    'site_web', 'fax', 'conditions_generales', 'latitude', 'longitude',
    'prix_public', 'frais_animaux', 'annee_construction'
  ];

  fieldsToClean.forEach(field => {
    if (preparedData[field] === '' || preparedData[field] === null) {
      preparedData[field] = null;
    }
  });

  // Convertir les booléens
  if (preparedData.hasOwnProperty('animaux_acceptes')) {
    preparedData.animaux_acceptes = Boolean(preparedData.animaux_acceptes);
  }

  // Convertir les nombres
  const numericFields = [
    'nombre_chambres_total', 'nombre_etages', 'delai_paiement_hotel',
    'delai_annulation_gratuite'
  ];

  numericFields.forEach(field => {
    if (preparedData[field]) {
      preparedData[field] = Number(preparedData[field]);
    }
  });

  // Formater les heures
  if (preparedData.check_in_time) {
    preparedData.check_in_time = formatTimeForAPI(preparedData.check_in_time);
  }
  if (preparedData.check_out_time) {
    preparedData.check_out_time = formatTimeForAPI(preparedData.check_out_time);
  }

  // Vérifier les modalités de paiement
  if (preparedData.modalites_paiement && !Array.isArray(preparedData.modalites_paiement)) {
    preparedData.modalites_paiement = null;
  }
  return preparedData;
};

// ✅ FONCTION POUR FORMATER LES HEURES
const formatTimeForAPI = (time) => {
  if (!time) return null;
  
  // Si c'est déjà au format HH:MM, le garder
  if (typeof time === 'string' && time.match(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)) {
    return time;
  }
  
  // Si c'est un objet Date, le formater
  if (time instanceof Date) {
    return time.toTimeString().slice(0, 5);
  }
  
  return null;
};
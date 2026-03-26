
import api from "../axios.config";
import { AUTH_ENDPOINTS } from "../../utils/constants/api.endpoints";
import { authValidator } from "../../utils/validators/auth.validator"; // À créer

/**
 * API d'authentification avec gestion d'erreurs et validation
 */

export const authApi = {
  register: async (userData) => {
    // Validation locale des données
    const validation = await authValidator.register.validate(userData);
    if (!validation.isValid) {
      throw { 
        response: { 
          status: 422,
          data: { 
            success: false,
            message: "Données invalides", 
            errors: validation.errors 
          } 
        } 
      };
    }
    
    try {
      const response = await api.post(AUTH_ENDPOINTS.REGISTER, userData);
      return response.data;
    } catch (error) {
      // 🔥 REFORMATAGE DES ERREURS BACKEND
      if (error.response?.status === 422) {
        const backendErrors = error.response.data.errors || {};
        
        // ✅ Convertir les erreurs Laravel (tableaux) en strings
        const formattedErrors = {};
        Object.keys(backendErrors).forEach(key => {
          formattedErrors[key] = Array.isArray(backendErrors[key]) 
            ? backendErrors[key][0]  // Prendre le premier message
            : backendErrors[key];
        });
        
        // ✅ Throw avec format uniforme
        throw {
          response: {
            status: 422,
            data: {
              success: false,
              message: error.response.data.message || 'Erreur de validation',
              errors: formattedErrors
            }
          }
        };
      }
      
      // Autres erreurs (500, 404, etc.)
      throw error;
    }
  },
  
  login: async (credentials) => {
    // Validation locale
    const validation = await authValidator.login.validate(credentials);
    if (!validation.isValid) {
      throw { 
        response: { 
          data: { 
            message: "Données invalides", 
            errors: validation.errors 
          } 
        } 
      };
    }

    try {
      const response = await api.post(AUTH_ENDPOINTS.LOGIN, credentials);
      
      // Stocker le token si connexion réussie
      if (response.data.data.token) {
        localStorage.setItem('authToken', response.data.data.token);
      }
      
      return response.data.data;
    } catch (error) {
      // Gestion spécifique des erreurs
      if (error.response?.status === 429) {
        const retryAfter = error.response.data.retry_after;
        throw {
          response: {
            data: {
              message: error.response.data.message,
              retry_after: retryAfter
            }
          }
        };
      }
      
      throw error;
    }
  },

  verifyAdminCode: async (verificationData) => {
    // Validation des données (optionnel mais recommandé)
    const validation = await authValidator.verifyAdminCode.validate(verificationData);
    if (!validation.isValid) {
      throw { 
        response: { 
          data: { 
            message: "Données de vérification invalides", 
            errors: validation.errors 
          } 
        } 
      };
    }
    
    const response = await api.post(AUTH_ENDPOINTS.VERIFY_ADMIN_CODE, verificationData);
    return response.data.data;
  },
  
  
logout: async () => {
  const token = localStorage.getItem("authToken");
  const response = await api.post(AUTH_ENDPOINTS.LOGOUT, {}, {
    headers: { Authorization: `Bearer ${token}` }
  });
  localStorage.removeItem('authToken');
  
  return response.data;
},
  
  getProfile: async () => {
    const response = await api.get(AUTH_ENDPOINTS.PROFILE);
    
    return response.data.data;
  },

 // 🔥 NOUVELLE MÉTHODE : Demande de réinitialisation
  forgotPassword: async (email) => {
    // Validation de l'email
    const validation = await authValidator.forgotPassword.validate({ email });
    if (!validation.isValid) {
      throw { 
        response: { 
          data: { 
            message: "Email invalide", 
            errors: validation.errors 
          } 
        } 
      };
    }

    const response = await api.post(AUTH_ENDPOINTS.FORGOT_PASSWORD, { email });
    return response.data;
  },

  // 🔥 NOUVELLE MÉTHODE : Réinitialisation du mot de passe
  resetPassword: async (resetData) => {
    // Validation des données
    const validation = await authValidator.resetPassword.validate(resetData);
    if (!validation.isValid) {
      throw { 
        response: { 
          data: { 
            message: "Données invalides", 
            errors: validation.errors 
          } 
        } 
      };
    }

    const response = await api.post(AUTH_ENDPOINTS.RESET_PASSWORD, resetData);
    return response.data;
  } 


};

export default authApi;
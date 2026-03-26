// src/services/auth.service.js
import api from "../api/axios.config";

export const authService = {
  // 🔑 Récupérer le token
  getToken: () => localStorage.getItem("authToken"),

  // 👤 Récupérer l'utilisateur
  getUser: () => {
    const userStr = localStorage.getItem("authUser");
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  // 💾 Sauvegarder l'authentification (token + user)
  saveAuth: (token, userData) => {
    localStorage.setItem("authToken", token);
    localStorage.setItem("authUser", JSON.stringify(userData));

    // Mettre à jour Axios
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  },

  // 💾 Sauvegarder seulement l'utilisateur
  saveUser: (userData) => {
    localStorage.setItem("authUser", JSON.stringify(userData));
  },

  // 🗑️ Nettoyer l'authentification
  clearAuth: () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");

    // Retirer le header
    delete api.defaults.headers.common["Authorization"];
  },

  // ✅ Vérifier si l'utilisateur est authentifié
  isAuthenticated: () => !!localStorage.getItem("authToken"),

  // 🔒 Vérifier le rôle de l'utilisateur
  hasRole: (role) => {
    const user = authService.getUser();
    return user?.role === role;
  },
};

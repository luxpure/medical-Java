import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL } from "../utils/constants/api.endpoints";

//let authToken = localStorage.getItem("authToken") || null;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 30000,
  withCredentials: true,
});

// --- Intercepteur de requête ---
api.interceptors.request.use(
  (config) => {
    // On récupère le token ici pour qu'il soit toujours à jour
    const token = localStorage.getItem("authToken"); 
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- Intercepteur de réponse ---
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (!status) {
      toast.error("Problème réseau, vérifiez votre connexion.");
    } else if (status >= 400 && status < 500) {
      toast.error(error.response?.data?.message || "Erreur côté client.");
    } else {
      toast.error("Erreur serveur, réessayez plus tard.");
    }

    return Promise.reject(error);
  }
);

// --- Helpers ---
export const setAuthToken = (token) => {
  authToken = token;
  if (token) localStorage.setItem("authToken", token);
  else localStorage.removeItem("authToken");
};

export const clearAuth = () => {
  authToken = null;
  localStorage.removeItem("authToken");
  localStorage.removeItem("authUser");
};

export const logout = () => {
  clearAuth();
  window.location.href = "/login";
};

export default api;

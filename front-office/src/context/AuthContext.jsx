// src/context/AuthContext.js
import { createContext, useState, useCallback, useMemo, useEffect } from "react";
import { authApi } from "../api/auth/auth.api";
import { authService } from "../services/auth.service";
import api from "../api/axios.config";
import { initEcho } from "../utils/echo-config";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(authService.getToken());
  const [user, setUser] = useState(authService.getUser());
  const [loading, setLoading] = useState(true);

  /**
   * 🔹 Initialisation du contexte utilisateur au démarrage
   */
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = authService.getToken();
      if (savedToken) {
        api.defaults.headers.common["Authorization"] = `Bearer ${savedToken}`;
        if (!user) {
          try {
            const profile = await authApi.getProfile();
            setUser(profile);
            authService.saveUser(profile);
          } catch {
            authService.clearAuth();
            setToken(null);
            setUser(null);
          }
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  /**
   * 🔹 Initialisation Laravel Echo dès que le token est disponible
   */
  useEffect(() => {
    if (token) {
      const echoInstance = initEcho();
      if (echoInstance) {
        window.Echo = echoInstance;
      }
    }
  }, [token]);

  // --- Connexion ---
  const login = useCallback(async (email, password) => {
    const response = await authApi.login({ email, password });
    const { token: receivedToken, user: receivedUser, requires_verification } = response;

    authService.saveAuth(receivedToken, receivedUser);
    api.defaults.headers.common["Authorization"] = `Bearer ${receivedToken}`;
    localStorage.setItem("authToken", receivedToken); // ✅ s'assurer que token est sauvegardé

    setToken(receivedToken);
    setUser(receivedUser);
    return { token: receivedToken, user: receivedUser, requires_verification };
  }, []);

  // --- Inscription ---
  const register = useCallback(async (userData) => {
    return await authApi.register(userData);
  }, []);

  // --- Vérification email ---
  const verifyEmail = useCallback(async (verificationToken) => {
    const response = await authApi.verifyEmail(verificationToken);
    const userData = response?.data?.user;
    if (!userData) throw new Error("Aucun utilisateur renvoyé");
    authService.saveUser(userData);
    setUser(userData);
    return userData;
  }, []);

  // --- Déconnexion ---
  const logout = useCallback(() => {
    authApi.logout().catch(console.error);
    authService.clearAuth();
    setToken(null);
    setUser(null);
    if (window.location.pathname !== "/") window.location.href = "/";
  }, []);

  // --- Login avec token existant ---
  const loginWithToken = useCallback(async (authToken) => {
    localStorage.setItem("authToken", authToken);
    api.defaults.headers.common["Authorization"] = `Bearer ${authToken}`;
    const userData = await authApi.getProfile();
    authService.saveAuth(authToken, userData);
    setToken(authToken);
    setUser(userData);
    return { token: authToken, user: userData };
  }, []);

  // --- Vérification code admin ---
  const verifyAdminCode = useCallback(async (idUtilisateur, code) => {
    const response = await authApi.verifyAdminCode({ idUtilisateur, code });
    if (response.verified) return response;
    throw new Error("Échec de la vérification");
  }, []);

  /**
   * 🔹 Context value
   */
  const value = useMemo(
    () => ({
      token,
      user,
      login,
      register,
      verifyEmail,
      logout,
      loginWithToken,
      verifyAdminCode,
      loading,
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

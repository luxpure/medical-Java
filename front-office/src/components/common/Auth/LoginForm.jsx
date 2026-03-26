// src/components/auth/forms/LoginForm.jsx

import { useState, useCallback } from "react";
import { Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { validateEmail, validatePassword } from "../../../utils/helpers/validation";
import InputField from "../UI/InputField";
import PasswordInput from "../UI/PasswordInput";
import Alert from "../UI/Alert";

const LoginForm = ({ onSubmit, loading, switchToRegister, onClose }) => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({ 
    email: "", 
    password: "" 
  });
  
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [retryAfter, setRetryAfter] = useState(null);

  // ✅ Validation d'un champ
  const validateField = useCallback((field, value) => {
    let error = "";
    
    if (field === "email") {
      if (!value.trim()) {
        error = "L'email est requis";
      } else if (!validateEmail(value)) {
        error = "Format d'email invalide";
      }
    } else if (field === "password") {
      if (!value) {
        error = "Le mot de passe est requis";
      } else if (value.length < 8) {
        error = "Le mot de passe doit contenir au moins 8 caractères";
      }
    }
    
    setErrors(prev => ({ ...prev, [field]: error }));
    return !error;
  }, []);

  // 📝 Changement de valeur
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setGlobalError(null); // Réinitialiser l'erreur globale
    
    if (touched[name]) {
      validateField(name, value);
    }
  }, [touched, validateField]);

  // 👆 Blur
  const handleBlur = useCallback((field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, formData[field]);
  }, [formData, validateField]);

  // 📤 Soumission
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setGlobalError(null);
    setRetryAfter(null);
    
    // Marquer tous les champs comme touchés
    setTouched({ email: true, password: true });
    
    // Valider
    const isEmailValid = validateField("email", formData.email);
    const isPasswordValid = validateField("password", formData.password);
    
    if (!isEmailValid || !isPasswordValid) {
      toast.error("Veuillez corriger les erreurs du formulaire");
      return;
    }
    
    try {
      await onSubmit(formData);
    } catch (error) {
      // Gestion des erreurs spécifiques
      const status = error.response?.status;
      const message = error.response?.data?.message;
      const data = error.response?.data;

      if (status === 429) {
        // Trop de tentatives
        setGlobalError(message);
        setRetryAfter(data.retry_after);
      } else if (status === 403) {
        // Problème de statut de compte
        setGlobalError(message);
        
        // Actions spécifiques selon le type d'erreur
        if (data.requires_email_verification) {
          // Optionnel: Proposer de renvoyer l'email
        }
      } else if (status === 401) {
        // Identifiants invalides
        setGlobalError(message || "Email ou mot de passe incorrect");
        setErrors({
          email: " ",
          password: " "
        });
      } else {
        setGlobalError(message || "Une erreur est survenue");
      }
    }
  }, [formData, validateField, onSubmit]);

  // 🔐 Mot de passe oublié
  const handleForgotPassword = useCallback(() => {
    onClose();
    setTimeout(() => navigate("/forgot-password"), 100);
  }, [onClose, navigate]);

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* ⚠️ Alerte globale */}
      {globalError && (
        <Alert
          type="error"
          message={globalError}
          onClose={() => setGlobalError(null)}
        />
      )}

      {/* ⏱️ Timer pour retry */}
      {retryAfter && (
        <Alert
          type="warning"
          message={`Veuillez patienter ${Math.ceil(retryAfter / 60)} minutes avant de réessayer`}
        />
      )}

      {/* 📧 Email */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
          Adresse email
        </label>
        <InputField
          icon={Mail}
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          onBlur={() => handleBlur("email")}
          placeholder="votre@email.com"
          autoComplete="email"
          hasError={!!errors.email}
          disabled={!!retryAfter}
          required
        />
        {errors.email && errors.email.trim() && (
          <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
            <span className="text-red-500 font-bold">•</span>
            {errors.email}
          </p>
        )}
      </div>

      {/* 🔒 Mot de passe */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">
            Mot de passe
          </label>
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-sm text-blue-700 hover:text-blue-800 hover:underline transition-colors font-medium"
            disabled={!!retryAfter}
          >
            Mot de passe oublié ?
          </button>
        </div>
        <PasswordInput
          name="password"
          value={formData.password}
          onChange={handleChange}
          onBlur={() => handleBlur("password")}
          placeholder="••••••••"
          error={errors.password?.trim() ? errors.password : null}
          autoComplete="current-password"
          disabled={!!retryAfter}
          required
        />
      </div>

      {/* ✅ Bouton */}
      <button
        type="submit"
        disabled={loading || !!retryAfter}
        className="
          w-full py-3 px-4
          bg-linear-to-r from-blue-800 to-blue-900
          text-white font-medium rounded-lg
          hover:from-blue-900 hover:to-blue-950
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
          disabled:opacity-50 disabled:cursor-not-allowed
          transition-all duration-200
          shadow-md hover:shadow-lg
          transform hover:-translate-y-0.5
          disabled:transform-none
        "
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Connexion en cours...
          </span>
        ) : (
          "Se connecter"
        )}
      </button>

      {/* Séparateur */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-white text-gray-500">Nouveau sur la plateforme ?</span>
        </div>
      </div>

      {/* Inscription */}
      <button
        type="button"
        onClick={switchToRegister}
        disabled={!!retryAfter}
        className="
          w-full py-3 px-4
          bg-white text-blue-800 font-medium rounded-lg
          border-2 border-blue-800
          hover:bg-blue-50
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
          disabled:opacity-50 disabled:cursor-not-allowed
          transition-all duration-200
          transform hover:-translate-y-0.5
          disabled:transform-none
        "
      >
        Créer un compte
      </button>
    </form>
  );
};

export default LoginForm;
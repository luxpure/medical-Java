// src/components/auth/forms/RegisterForm.jsx

import { useState, useCallback } from "react";
import { User, Phone, Building, Users, Mail } from "lucide-react";
import { toast } from "react-toastify";
import { validateEmail, validatePhone, validatePassword } from "../../../utils/helpers/validation";
import InputField from "../UI/InputField";
import PasswordInput from "../UI/PasswordInput";
import Alert from "../UI/Alert";

const roles = [
  { key: "hotel", label: "Hôtel", icon: Building, color: "blue" },
  { key: "agence", label: "Agence", icon: Users, color: "teal" }
];

const RegisterForm = ({ onSubmit, loading, switchToLogin }) => {
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    password: "",
    password_confirmation: "",
    role: ""
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [globalError, setGlobalError] = useState(null);

  // ✅ Validation d'un champ
  const validateField = useCallback((field, value) => {
    let error = "";

    switch (field) {
      case "nom":
        if (!value.trim()) {
          error = "Le nom est requis";
        } else if (value.trim().length < 2) {
          error = "Le nom doit contenir au moins 2 caractères";
        } else if (value.length > 255) {
          error = "Le nom ne doit pas dépasser 255 caractères";
        } else if (!/^[a-zA-ZÀ-ÿ\s\-']+$/.test(value)) {
          error = "Le nom ne peut contenir que des lettres, espaces, tirets et apostrophes";
        }
        break;

      case "prenom":
        if (!value.trim()) {
          error = "Le prénom est requis";
        } else if (value.trim().length < 2) {
          error = "Le prénom doit contenir au moins 2 caractères";
        } else if (value.length > 255) {
          error = "Le prénom ne doit pas dépasser 255 caractères";
        } else if (!/^[a-zA-ZÀ-ÿ\s\-']+$/.test(value)) {
          error = "Le prénom ne peut contenir que des lettres, espaces, tirets et apostrophes";
        }
        break;

      case "email":
        if (!value.trim()) {
          error = "L'adresse email est requise";
        } else if (!validateEmail(value)) {
          error = "Le format de l'email est invalide";
        }
        break;

      case "telephone":
        if (!value) {
          error = "Le numéro de téléphone est requis";
        }else if (value && !validatePhone(value)) {
          error = "Le format du téléphone est invalide (ex: 06 12 34 56 78)";
        }
        break;

      case "password":
        if (!value) {
          error = "Le mot de passe est requis";
        } else if (value.length < 8) {
          error = "Le mot de passe doit contenir au moins 8 caractères";
        } else if (!validatePassword(value)) {
          error = "Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre";
        }
        break;

      case "password_confirmation":
        if (!value) {
          error = "La confirmation du mot de passe est requise";
        } else if (value !== formData.password) {
          error = "Les mots de passe ne correspondent pas";
        }
        break;

      case "role":
        if (!value) {
          error = "Veuillez sélectionner un type de compte";
        }
        break;

      default:
        break;
    }

    setErrors(prev => ({ ...prev, [field]: error }));
    return !error;
  }, [formData.password]);

  // 📝 Changement de valeur
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setGlobalError(null);

    // Nettoyer l'erreur du champ en cours de modification
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }

    if (touched[name]) {
      validateField(name, value);
    }

    // Revalider la confirmation si le mot de passe change
    if (name === "password" && touched.password_confirmation) {
      validateField("password_confirmation", formData.password_confirmation);
    }
  }, [touched, validateField, formData.password_confirmation, errors]);

  // 👆 Blur
  const handleBlur = useCallback((field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, formData[field]);
  }, [formData, validateField]);

  // 🎯 Sélection du rôle
  const handleRoleChange = useCallback((role) => {
    const newRole = formData.role === role ? "" : role;
    setFormData(prev => ({ ...prev, role: newRole }));
    setTouched(prev => ({ ...prev, role: true }));
    validateField("role", newRole);
    setGlobalError(null);
    
    // Nettoyer l'erreur du rôle
    if (errors.role) {
      setErrors(prev => ({ ...prev, role: "" }));
    }
  }, [formData.role, validateField, errors.role]);

  // 📤 Soumission
// src/components/auth/forms/RegisterForm.jsx

const handleSubmit = useCallback(async (e) => {
  e.preventDefault();
  setGlobalError(null);
  setErrors({}); // Réinitialiser toutes les erreurs

  // Marquer tous les champs comme touchés
  const allFields = ["nom", "prenom", "email", "telephone", "password", "password_confirmation", "role"];
  const touchedState = allFields.reduce((acc, field) => ({ ...acc, [field]: true }), {});
  setTouched(touchedState);

  // Valider tous les champs
  const validations = allFields.map(field => validateField(field, formData[field]));
  const isValid = validations.every(v => v);

  if (!isValid) {
    // 🔥 NE PAS afficher de message global si erreurs de validation frontend
    toast.error("Veuillez corriger les erreurs du formulaire");
    
    // Scroller vers la première erreur
    setTimeout(() => {
      const firstErrorField = document.querySelector('[class*="border-red"]');
      if (firstErrorField) {
        firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstErrorField.focus();
      }
    }, 100);
    
    return;
  }

  try {
    await onSubmit(formData);
  } catch (error) {
    console.log("🔴 Erreur complète:", error);

    const apiResponse = error.response?.data;
    const status = error.response?.status;

    // ✅ GESTION ERREUR 422 (Validation backend)
    if (status === 422 && apiResponse?.errors) {
  setErrors(apiResponse.errors);

  // Créer le message côté frontend
  const errorCount = Object.keys(apiResponse.errors).length;
  const firstError = Object.values(apiResponse.errors)[0];
  
  const toastMsg = errorCount === 1 
    ? firstError 
    : `${errorCount} erreurs détectées. Veuillez corriger le formulaire.`;
  
  toast.error(toastMsg, { autoClose: 5000 });
  
  // Scroller vers la première erreur
  setTimeout(() => {
    const firstErrorField = document.querySelector('[class*="border-red"]');
    if (firstErrorField) {
      firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstErrorField.focus();
    }
  }, 100);
}
    // ✅ AUTRES ERREURS (500, 404, réseau, etc.)
    else {
      const errorMsg = apiResponse?.message || "Une erreur est survenue lors de l'inscription";
      setGlobalError(errorMsg);
      toast.error(errorMsg);
    }
  }
}, [formData, validateField, onSubmit]);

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

      {/* 👤 Nom & Prénom */}
      <div className="grid grid-cols-2 gap-4">
        {/* Nom */}
        <div>
          <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-1.5">
            Nom <span className="text-red-500">*</span>
          </label>
          <InputField
            icon={User}
            type="text"
            name="nom"
            value={formData.nom}
            onChange={handleChange}
            onBlur={() => handleBlur("nom")}
            placeholder="Nom"
            autoComplete="family-name"
            hasError={!!errors.nom} // 🔥 Simplifier la condition
            disabled={loading}
            required
          />
          {errors.nom && ( // 🔥 Afficher si erreur existe
            <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
              <span className="text-red-500 font-bold">•</span>
              {errors.nom}
            </p>
          )}
        </div>

        {/* Prénom */}
        <div>
          <label htmlFor="prenom" className="block text-sm font-medium text-gray-700 mb-1.5">
            Prénom <span className="text-red-500">*</span>
          </label>
          <InputField
            icon={User}
            type="text"
            name="prenom"
            value={formData.prenom}
            onChange={handleChange}
            onBlur={() => handleBlur("prenom")}
            placeholder="Prénom"
            autoComplete="given-name"
            hasError={!!errors.prenom}
            disabled={loading}
            required
          />
          {errors.prenom && (
            <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
              <span className="text-red-500 font-bold">•</span>
              {errors.prenom}
            </p>
          )}
        </div>
      </div>

      {/* 📧 Email */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
          Adresse email <span className="text-red-500">*</span>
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
          disabled={loading}
          required
        />
        {errors.email && (
          <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
            <span className="text-red-500 font-bold">•</span>
            {errors.email}
          </p>
        )}
      </div>

      {/* 📱 Téléphone */}
      <div>
        <label htmlFor="telephone" className="block text-sm font-medium text-gray-700 mb-1.5">
          Téléphone  <span className="text-red-500">*</span>
        </label>
        <InputField
          icon={Phone}
          type="tel"
          name="telephone"
          value={formData.telephone}
          onChange={handleChange}
          onBlur={() => handleBlur("telephone")}
          placeholder="+212 6 12 34 56 78"
          autoComplete="tel"
          hasError={!!errors.telephone}
          disabled={loading}
        />
        {errors.telephone && (
          <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
            <span className="text-red-500 font-bold">•</span>
            {errors.telephone}
          </p>
        )}
      </div>

      {/* 🏢 Sélection du rôle */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Type de compte <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 gap-4">
          {roles.map(({ key, label, icon: Icon }) => (
            <div
              key={key}
              onClick={() => !loading && handleRoleChange(key)}
              className={`
                p-4 border-2 rounded-lg transition-all duration-200
                ${loading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
                ${formData.role === key 
                  ? 'border-blue-500 bg-blue-50' 
                  : errors.role
                    ? "border-red-300 hover:border-red-400" 
                    : "border-gray-300 hover:border-blue-300"
                }
              `}
            >
              <div className="flex items-center space-x-3">
                <div className={`
                  w-4 h-4 rounded border-2 flex items-center justify-center
                  ${formData.role === key 
                    ? 'border-blue-500 bg-blue-500' 
                    : "border-gray-300"
                  }
                `}>
                  {formData.role === key && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                </div>
                <Icon className={`h-5 w-5 ${key === "hotel" ? "text-blue-600" : "text-teal-600"}`} />
                <span className="font-medium text-gray-900">{label}</span>
              </div>
            </div>
          ))}
        </div>
        {errors.role && (
          <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
            <span className="text-red-500 font-bold">•</span>
            {errors.role}
          </p>
        )}
      </div>

      {/* 🔒 Mot de passe */}
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
          Mot de passe <span className="text-red-500">*</span>
        </label>
        <PasswordInput
          name="password"
          value={formData.password}
          onChange={handleChange}
          onBlur={() => handleBlur("password")}
          placeholder="••••••••"
          error={errors.password || null}
          autoComplete="new-password"
          disabled={loading}
          required
        />
        {!errors.password && formData.password && (
          <p className="mt-1.5 text-xs text-gray-500">
            Au moins 8 caractères, une majuscule, une minuscule et un chiffre
          </p>
        )}
      </div>

      {/* 🔒 Confirmation mot de passe */}
      <div>
        <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 mb-1.5">
          Confirmer le mot de passe <span className="text-red-500">*</span>
        </label>
        <PasswordInput
          name="password_confirmation"
          value={formData.password_confirmation}
          onChange={handleChange}
          onBlur={() => handleBlur("password_confirmation")}
          placeholder="••••••••"
          error={errors.password_confirmation || null}
          autoComplete="new-password"
          disabled={loading}
          required
        />
      </div>

      {/* ✅ Bouton d'inscription */}
      <button
        type="submit"
        disabled={loading}
        className="
          w-full py-3 px-4
          bg-gradient-to-r from-blue-800 to-blue-900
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
            Inscription en cours...
          </span>
        ) : (
          "Créer mon compte"
        )}
      </button>

      {/* Séparateur */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-white text-gray-500">Déjà inscrit ?</span>
        </div>
      </div>

      {/* Connexion */}
      <button
        type="button"
        onClick={switchToLogin}
        disabled={loading}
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
        Se connecter
      </button>
    </form>
  );
};

export default RegisterForm;
// src/pages/auth/ResetPasswordPage.jsx

import { useState, useEffect } from "react";
import { Lock, Eye, EyeOff, CheckCircle, XCircle } from "lucide-react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { validatePassword } from "../../utils/helpers/validation";
import { authApi } from "../../api/auth/auth.api"; // 🔥 Import API

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [formData, setFormData] = useState({
    password: "",
    password_confirmation: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState({
    password: false,
    confirmation: false,
  });

  // Vérifier si le token existe
  useEffect(() => {
    if (!token) {
      toast.error("Lien invalide");
      navigate("/forgot-password");
    }
  }, [token, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!validatePassword(formData.password)) {
      newErrors.password =
        "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre";
    }

    if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = "Les mots de passe ne correspondent pas";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation locale pour feedback immédiat
    if (!validateForm()) {
      toast.error("Veuillez corriger les erreurs du formulaire");
      return;
    }

    setLoading(true);

    try {
      // 🔥 Appel à l'API séparée
      const response = await authApi.resetPassword({
        token,
        password: formData.password,
        password_confirmation: formData.password_confirmation,
      });

      setSuccess(true);
      toast.success(response.message || "Mot de passe réinitialisé !");
      
      // Redirection après 3 secondes
      setTimeout(() => navigate("/"), 3000);
    } catch (err) {
      const message = err.response?.data?.message || "Une erreur est survenue";
      toast.error(message);
      
      // Si le token est invalide, rediriger
      if (err.response?.status === 400) {
        setTimeout(() => navigate("/forgot-password"), 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  // Vue de succès
  if (success) {
    return (
      <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Mot de passe réinitialisé !
              </h1>
              <p className="text-gray-600">
                Votre mot de passe a été mis à jour avec succès.
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-gray-700">
                Vous allez être redirigé vers la page de connexion dans quelques instants...
              </p>
            </div>

            <Link
              to="/"
              className="inline-block w-full py-3 bg-blue-800 text-white rounded-lg hover:bg-blue-900 transition-all duration-200 font-medium"
            >
              Se connecter maintenant
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="h-8 w-8 text-blue-800" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Nouveau mot de passe
          </h1>
          <p className="text-gray-600">
            Choisissez un mot de passe sécurisé
          </p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nouveau mot de passe */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Nouveau mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                id="password"
                type={passwordVisible.password ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                  errors.password ? "border-red-500" : "border-gray-300"
                }`}
                required
              />
              <button
                type="button"
                onClick={() =>
                  setPasswordVisible((prev) => ({ ...prev, password: !prev.password }))
                }
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {passwordVisible.password ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-2 text-sm text-red-600 flex items-start gap-1">
                <XCircle className="h-4 w-4 mt-0.5 shrink-0" />
                {errors.password}
              </p>
            )}
          </div>

          {/* Confirmation */}
          <div>
            <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 mb-2">
              Confirmer le mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                id="password_confirmation"
                type={passwordVisible.confirmation ? "text" : "password"}
                name="password_confirmation"
                value={formData.password_confirmation}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                  errors.password_confirmation ? "border-red-500" : "border-gray-300"
                }`}
                required
              />
              <button
                type="button"
                onClick={() =>
                  setPasswordVisible((prev) => ({
                    ...prev,
                    confirmation: !prev.confirmation,
                  }))
                }
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {passwordVisible.confirmation ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
            {errors.password_confirmation && (
              <p className="mt-2 text-sm text-red-600 flex items-start gap-1">
                <XCircle className="h-4 w-4 mt-0.5 shrink-0" />
                {errors.password_confirmation}
              </p>
            )}
          </div>

          {/* Critères de sécurité */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-xs font-medium text-gray-700 mb-2">
              Votre mot de passe doit contenir :
            </p>
            <ul className="space-y-1 text-xs text-gray-600">
              <li className="flex items-center gap-2">
                <span className={formData.password.length >= 8 ? "text-green-600" : "text-gray-400"}>
                  {formData.password.length >= 8 ? "✓" : "○"}
                </span>
                Au moins 8 caractères
              </li>
              <li className="flex items-center gap-2">
                <span className={/[A-Z]/.test(formData.password) ? "text-green-600" : "text-gray-400"}>
                  {/[A-Z]/.test(formData.password) ? "✓" : "○"}
                </span>
                Une lettre majuscule
              </li>
              <li className="flex items-center gap-2">
                <span className={/[a-z]/.test(formData.password) ? "text-green-600" : "text-gray-400"}>
                  {/[a-z]/.test(formData.password) ? "✓" : "○"}
                </span>
                Une lettre minuscule
              </li>
              <li className="flex items-center gap-2">
                <span className={/[0-9]/.test(formData.password) ? "text-green-600" : "text-gray-400"}>
                  {/[0-9]/.test(formData.password) ? "✓" : "○"}
                </span>
                Un chiffre
              </li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-800 text-white rounded-lg hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Réinitialisation...
              </span>
            ) : (
              "Réinitialiser le mot de passe"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
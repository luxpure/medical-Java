// src/pages/auth/ForgotPasswordPage.jsx

import { useState } from "react";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { validateEmail } from "../../utils/helpers/validation";
import { authApi } from "../../api/auth/auth.api"; // 🔥 Import API

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validation locale pour feedback immédiat
    if (!validateEmail(email)) {
      setError("Format d'email invalide");
      return;
    }

    setLoading(true);

    try {
      // 🔥 Appel à l'API séparée
      const response = await authApi.forgotPassword(email);
      
      setEmailSent(true);
      toast.success(response.message || "Email envoyé avec succès !");
    } catch (err) {
      const message = err.response?.data?.message || "Une erreur est survenue";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
          <div className="text-center space-y-6">
            {/* Icône de succès */}
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>

            {/* Titre */}
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Email envoyé !
              </h1>
              <p className="text-gray-600">
                Nous avons envoyé un lien de réinitialisation à
              </p>
              <p className="font-semibold text-blue-800 mt-1">{email}</p>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
              <p className="text-sm text-gray-700">
                <strong>Étapes suivantes :</strong>
              </p>
              <ul className="mt-2 space-y-1 text-sm text-gray-600">
                <li>• Vérifiez votre boîte de réception</li>
                <li>• Cliquez sur le lien reçu (valide 1h)</li>
                <li>• Définissez votre nouveau mot de passe</li>
              </ul>
            </div>

            {/* Note */}
            <p className="text-xs text-gray-500">
              Vous n'avez rien reçu ? Vérifiez vos spams ou{" "}
              <button
                onClick={() => setEmailSent(false)}
                className="text-blue-800 hover:underline font-medium"
              >
                renvoyez l'email
              </button>
            </p>

            {/* Retour */}
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-blue-800 hover:text-blue-900 font-medium transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour à l'accueil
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
            <Mail className="h-8 w-8 text-blue-800" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Mot de passe oublié ?
          </h1>
          <p className="text-gray-600">
            Entrez votre email pour recevoir un lien de réinitialisation
          </p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Adresse email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                  error ? "border-red-500" : "border-gray-300"
                }`}
                required
              />
            </div>
            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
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
                Envoi en cours...
              </span>
            ) : (
              "Envoyer le lien"
            )}
          </button>
        </form>

        {/* Liens de navigation */}
        <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 text-blue-800 hover:text-blue-900 font-medium transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour à l'accueil
          </Link>
          
          <p className="text-center text-sm text-gray-600">
            Vous vous souvenez de votre mot de passe ?{" "}
            <button
              onClick={() => navigate("/")}
              className="text-blue-800 hover:text-blue-900 font-medium"
            >
              Connectez-vous
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
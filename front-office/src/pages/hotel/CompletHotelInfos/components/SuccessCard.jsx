// src/components/hotel/CompleteHotelInfo/SuccessCard.jsx
import React from "react";
import {authApi} from "../../../../api/auth/auth.api";

const SuccessCard = ({ message = "", onReturnHome }) => {
  const handleLogoutAndRedirect = async () => {
    try {
      // 1. Appeler l'API logout côté serveur
      await authApi.logout();
    } catch (error) {
      console.warn("Erreur lors du logout API:", error);
    }

    try {
      // 2. Vider le localStorage
      localStorage.removeItem("authToken");
      localStorage.removeItem("userData");

      // 3. Rediriger vers l'accueil via callback ou fallback
      if (onReturnHome) onReturnHome();
      else window.location.href = "/";
    } catch (error) {
      console.error("Erreur lors du logout:", error);
      window.location.href = "/";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-xl">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              ></path>
            </svg>
          </div>

          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Informations enregistrées avec succès !
          </h2>

          <p className="text-gray-600 mb-6">{message}</p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-blue-800 text-sm">
            <strong>Prochaines étapes :</strong>
            <ul className="list-disc list-inside">
              <li>Notre équipe va vérifier vos informations</li>
              <li>Vous recevrez une notification une fois approuvé</li>
              <li>Vous pourrez alors accéder à votre tableau de bord complet</li>
            </ul>
          </div>

          <button
            onClick={handleLogoutAndRedirect}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-200"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuccessCard;

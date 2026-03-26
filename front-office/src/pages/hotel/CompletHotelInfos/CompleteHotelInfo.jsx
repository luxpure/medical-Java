import { useEffect, useState,useCallback  } from "react";
import { useNavigate } from "react-router-dom";
import { hotelInfoApi } from "../../../api/hotel/hotelInfo.api";
import {authApi} from "../../../api/auth/auth.api";

// Import des sous-composants
import Stepper from "../../../components/common/UI/Stepper";
import {Step1_BasicInfo,Step2_Equipements,Step3_Services} from "./components/index";
import NavigationButtons from "../../../components/common/UI/NavigationButtons";

export default function CompleteHotelInfo() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState(null)
  const [hotelData, setHotelData] = useState({
    nom: "", ville: "",email:"",description:"", pays: "", adresse: "", etoiles: 0,
    equipements: [], services: [], regles: [],
    checkIn: "", checkOut: "", animaux: ""
  });

  const [equipementsList, setEquipementsList] = useState([]);
  const [servicesList, setServicesList] = useState([]);
  const [reglesList, setReglesList] = useState([]);
  const steps = [
    { id: 1, title: "Informations de base" },
    { id: 2, title: "Équipements" },
    { id: 3, title: "Services" },
  ];

  // Récupérer les listes depuis l'API
useEffect(() => {
  const fetchData = async () => {
    try {
      const equipResponse = await hotelInfoApi.getEquipements();
      // Ici on récupère le tableau à l'intérieur
      setEquipementsList(equipResponse.data.equipements || []);

      const serviceResponse = await hotelInfoApi.getServices();
      setServicesList(serviceResponse.data.services || []);

      const regleResponse = await hotelInfoApi.getReglesMaison();
      setReglesList(regleResponse.data.regles || []);
    } catch (err) {
      console.error("Erreur lors de la récupération des données :", err);
    }
  };

  fetchData();
}, []);

  // Gestion étoiles
  const renderStars = useCallback(() => {
    return [1, 2, 3, 4, 5].map((num) => (
      <button
        key={num}
        type="button"
        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-110 ${
          hotelData.etoiles >= num 
            ? "bg-yellow-400 text-white shadow-lg ring-2 ring-yellow-300 ring-offset-2" 
            : "bg-gray-100 text-gray-400 hover:bg-gray-200"
        }`}
        onClick={() => setHotelData((prev) => ({ ...prev, etoiles: num }))}
      >
        <span className="text-lg font-bold">{num}</span>
        <span className="text-sm">★</span>
      </button>
    ));
  }, [hotelData.etoiles]);

  // Soumission finale
  const handleFinish = useCallback(async () => {
    setLoading(true);
    try {
      await hotelInfoApi.completeHotelInfo(hotelData);
      setSubmissionStatus('success');
      setIsSubmitted(true);
      setMessage("Informations enregistrées avec succès !");
    } catch (err) {
      setSubmissionStatus('error');
      setMessage(err.response?.data?.message || "Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  }, [hotelData, currentStep]);

// Afficher la carte de confirmation si soumis avec succès
if (isSubmitted && submissionStatus === 'success') {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-xl">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Informations enregistrées avec succès !
          </h2>
          
          <p className="text-gray-600 mb-6">
            Vos informations d'hôtel ont été soumises avec succès. 
            Vous pouvez accéder à votre espace après vérification de notre part.
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="text-blue-800 text-sm">
              <strong>Prochaines étapes :</strong><br />
              <ul>
                <li>Notre équipe va vérifier vos informations</li>
                <li>Vous recevrez une notification une fois approuvé</li>
                <li>Vous pourrez alors accéder à votre tableau de bord complet</li>
              </ul>
            </div>
          </div>
          
          <button
            onClick={async () => {
              try {
                // 1. Appeler l'API de logout côté serveur
                await authApi.logout();
              } catch (error) {
                console.warn("Erreur lors du logout API:", error);
                // Continuer même si l'API échoue
              }
              
              try {
                // 2. Vider le localStorage
                localStorage.removeItem("authToken");
                localStorage.removeItem("userData");
                
                // 3. Mettre à jour le contexte d'authentification
                // (Supposons que votre AuthContext a une fonction logout)
                // Si vous n'avez pas de contexte, vous devrez peut-être recharger la page
                
                // 4. Rediriger vers l'accueil
                window.location.href = "/"; // ← Solution simple qui fonctionne toujours
                
              } catch (error) {
                console.error("Erreur lors du logout:", error);
                window.location.href = "/"; // Redirection de fallback
              }
            }}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-200"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    </div>
  );
}

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-xl">
        <h2 className="text-3xl font-bold mb-2 text-center text-indigo-800">
          Finalisez votre profil hôtelier
        </h2>
        <p className="text-gray-600 text-center mb-8">
          Complétez ces informations pour offrir la meilleure expérience à vos clients
        </p>
        
        {message && (
          <div
            className={`mb-6 p-4 rounded-lg text-center ${
              message.includes("succès")
                ? "bg-green-100 text-green-700 border border-green-300"
                : "bg-red-100 text-red-700 border border-red-300"
            }`}
          >
            {message}
          </div>
        )}

        {/* Stepper */}
        <Stepper steps={steps} currentStep={currentStep} />

        {/* Wizard container */}
        <div className="bg-white rounded-lg p-6 border border-gray-100 shadow-sm">
          {/* Step 1: Infos de base */}
          {currentStep === 1 && (
            <Step1_BasicInfo 
              hotelData={hotelData} 
              setHotelData={setHotelData} 
              renderStars={renderStars} 
            />
          )}

          {/* Step 2: Équipements */}
          {currentStep === 2 && (
            <Step2_Equipements 
              hotelData={hotelData} 
              setHotelData={setHotelData} 
              equipementsList={equipementsList} 
            />
          )}

          {/* Step 3: Services */}
          {currentStep === 3 && (
            <Step3_Services 
              hotelData={hotelData} 
              setHotelData={setHotelData} 
              servicesList={servicesList} 
            />
          )}
          {/* Navigation */}
          <NavigationButtons 
            currentStep={currentStep} 
            setCurrentStep={setCurrentStep} 
            loading={loading} 
            handleFinish={handleFinish} 
            steps={steps} 
          />
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}
import { useState, useEffect, useRef, useCallback } from "react";
import { X } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../../hooks/useAuth";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import { useNavigate } from "react-router-dom";

const AuthModal = ({ isOpen, onClose, initialMode = "login" }) => {
  
  const { login, register } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const modalRef = useRef(null);
  const navigate = useNavigate();
useEffect(() => {
  if (isOpen) {
    document.body.style.overflow = "hidden";
  } else {
    document.body.style.overflow = "";
  }

  return () => {
    document.body.style.overflow = "";
  };
}, [isOpen]);
  useEffect(() => {
    if (isOpen) setMode(initialMode);
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (isOpen && modalRef.current) modalRef.current.focus();
  }, [isOpen, mode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose]
  );

  const switchToLogin = useCallback(() => {
    setMode("login");
    setError(null); // Réinitialiser les erreurs lors du changement de mode
  }, []);

  const switchToRegister = useCallback(() => {
    setMode("register");
    setError(null); // Réinitialiser les erreurs lors du changement de mode
  }, []);

  const handleLogin = async (loginData) => {
    setLoading(true);
    setError(null); // Réinitialiser les erreurs avant la nouvelle tentative
    try {
      // ✅ On appelle directement le login du contexte
      const user = await login(loginData.email, loginData.password);
      switch (user.user.role) {
        case "hotel":
          navigate("/hotel");
          toast.success("Connexion réussie !");
          break;
        case "agence":
          navigate("/agence");
          toast.success("Connexion réussie !");
          break;
        default:
          navigate("/"); // page par défaut
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (registerData) => {
    setLoading(true);
    setError(null); // Réinitialiser les erreurs avant la nouvelle tentative
    try {
      const res = await register(registerData);
      toast.success(res.message || "Inscription réussie ! Vérifiez votre email.");
      switchToLogin();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur d'inscription");
    } finally {
      setLoading(false);
    }
  };
  
  if (!isOpen) return null;

 return (
    <div
      ref={modalRef}
      tabIndex={-1}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-9999"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg transform transition-all duration-300 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {mode === "login" ? "Connexion" : "Inscription"}
          </h2>
          <button onClick={onClose} aria-label="Fermer le modal">
            <X className="h-6 w-6 text-gray-400 hover:text-gray-600" />
          </button>
        </div>

        {/* Affichage de l'erreur */}
        {error && (
          <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
            <div className="shrink-0">
              <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Erreur</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
            </div>
            <button 
              onClick={() => setError(null)}
              className="ml-auto pl-4"
            >
              <X className="h-4 w-4 text-red-400 hover:text-red-600" />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="p-6">
          {mode === "login" ? (
            <LoginForm
              onSubmit={handleLogin}
              loading={loading}
              switchToRegister={switchToRegister}
              onClose={onClose} // 🔥 PASSER onClose ICI
            />
          ) : (
            <RegisterForm
              onSubmit={handleRegister}
              loading={loading}
              switchToLogin={switchToLogin}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
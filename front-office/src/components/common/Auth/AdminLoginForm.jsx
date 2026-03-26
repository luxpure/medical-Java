import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../../hooks/useAuth";
import { Shield, Lock, Mail, Eye, EyeOff, CircleAlert as AlertCircle, CircleCheck as CheckCircle, Loader, ArrowLeft, Key, UserCheck } from 'lucide-react';

const AdminLoginForm = ({ onBackToMain }) => {
  const navigate = useNavigate();
  const { login , verifyAdminCode  } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    adminCode: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1); // 1: Credentials, 2: Admin Code
  const [attempts, setAttempts] = useState(0);
  const [lockoutTime, setLockoutTime] = useState(null);
  const [adminProfile, setAdminProfile] = useState(null);

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    setError('');
  };

  const handleStepOne = async (e) => {
  e.preventDefault();
  
  if (lockoutTime && Date.now() < lockoutTime) {
    const remainingTime = Math.ceil((lockoutTime - Date.now()) / 1000);
    setError(`Compte verrouillé. Réessayez dans ${remainingTime} secondes.`);
    return;
  }

  setLoading(true);
  setError('');

  try {
    // 🔥 MODIFICATION : Récupérer requires_verification depuis la réponse
    const { token, user, requires_verification } = await login(formData.email, formData.password);
    
    // Vérifier si l'utilisateur est un admin
    if (user.role !== 'admin') {
      setError('Accès réservé aux administrateurs uniquement');
      return;
    }

    // 🔥 MODIFICATION : Vérifier si la vérification est requise
    if (requires_verification) {
      setAdminProfile(user);
      setStep(2);
      setAttempts(0);
    } else {
      // Si pas de vérification requise, rediriger directement
      navigate('/admin');
    }
    
  } catch (err) {
    setAttempts(prev => prev + 1);
    
    if (attempts >= 2) {
      setLockoutTime(Date.now() + 30000);
      setError('Trop de tentatives. Compte verrouillé pendant 30 secondes.');
    } else {
      setError(err.response?.data?.message || 'Email ou mot de passe incorrect');
    }
  } finally {
    setLoading(false);
  }
};

  const handleStepTwo = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 🔥 MODIFICATION : Validation plus stricte du code
      if (formData.adminCode.length !== 6) {
        setError('Le code doit contenir exactement 6 chiffres');
        return;
      }

      // 🔥 REMPLACER la simulation par l'appel API réel
      await verifyAdminCode(adminProfile.idUtilisateur, formData.adminCode);
      // Si verifyAdminCode ne throw pas d'erreur, la vérification est réussie
      navigate('/admin');
      
    } catch (err) {
      // 🔥 MODIFICATION : Gestion d'erreur spécifique
      setError(err.response?.data?.message || 'Code de vérification invalide ou expiré');
    } finally {
      setLoading(false);
    }
  };

  const getRoleIcon = () => {
    if (!adminProfile) return <Shield className="h-6 w-6" />;
    return <Shield className="h-6 w-6 text-blue-600" />; // Toujours bleu pour admin
    };

    const getRoleColor = () => {
    if (!adminProfile) return 'from-gray-600 to-gray-800';
    return 'from-blue-600 to-blue-800'; // Toujours bleu pour admin
    };

    const getRoleName = () => {
    if (!adminProfile) return 'Administrateur';
    return 'Administrateur'; // Toujours "Administrateur"
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className={`inline-flex p-4 rounded-full bg-gradient-to-r ${getRoleColor()} mb-4`}>
            {getRoleIcon()}
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {step === 1 ? 'Espace Administrateur' : `Bienvenue, ${getRoleName()}`}
          </h1>
          <p className="text-blue-200">
            {step === 1 
              ? 'Accès réservé aux administrateurs système' 
              : 'Finalisez votre authentification'
            }
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20">
          {/* Progress Indicator */}
          <div className="flex items-center justify-center mb-6">
            <div className="flex items-center space-x-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                1
              </div>
              <div className={`w-16 h-1 ${step >= 2 ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                2
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg flex items-center space-x-3">
              <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
              <span className="text-red-200 text-sm">{error}</span>
            </div>
          )}

          {/* Step 1: Credentials */}
          {step === 1 && (
            <form onSubmit={handleStepOne} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Email Administrateur
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="votre@email.admin"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Mot de Passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || (lockoutTime && Date.now() < lockoutTime)}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 transform hover:scale-105 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <Loader className="h-5 w-5 animate-spin" />
                    <span>Vérification...</span>
                  </>
                ) : (
                  <>
                    <span>Continuer</span>
                    <CheckCircle className="h-5 w-5" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Step 2: Admin Code */}
          {step === 2 && (
            <form onSubmit={handleStepTwo} className="space-y-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Key className="h-8 w-8 text-green-400" />
                </div>
                <p className="text-blue-200">
                  Un code de vérification a été envoyé à votre email. 
                  Saisissez-le ci-dessous pour finaliser la connexion.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Code de Sécurité
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    name="adminCode"
                    value={formData.adminCode}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-center font-mono text-lg tracking-widest"
                    placeholder="Code de sécurité"
                    required
                  />
                </div>
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setAdminProfile(null);
                    setFormData(prev => ({ ...prev, adminCode: '' }));
                  }}
                  className="flex-1 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all duration-200 font-medium flex items-center justify-center space-x-2"
                >
                  <ArrowLeft className="h-5 w-5" />
                  <span>Retour</span>
                </button>
                
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-200 transform hover:scale-105 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <>
                      <Loader className="h-5 w-5 animate-spin" />
                      <span>Connexion...</span>
                    </>
                  ) : (
                    <>
                      <span>Se connecter</span>
                      <UserCheck className="h-5 w-5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Information */}
          <div className="mt-8 p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg">
            <h4 className="text-blue-200 font-medium mb-2">Accès Administrateur</h4>
            <div className="text-sm text-blue-100">
              <p>Utilisez vos identifiants administrateur pour accéder à l'interface de gestion.</p>
            </div>
          </div>

          {/* Back to Main */}
          <div className="mt-6 text-center">
            <button
              onClick={onBackToMain}
              className="text-blue-300 hover:text-white transition-colors duration-200 text-sm flex items-center justify-center space-x-2 mx-auto"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Retour à l'accueil</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginForm;
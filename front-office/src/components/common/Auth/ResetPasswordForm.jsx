// src/components/auth/forms/ResetPasswordForm.jsx

import { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";
import InputField from "../UI/InputField";
import { toast } from "react-toastify";
import { validatePassword } from "../../../utils/helpers/validation";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";

const ResetPasswordForm = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [formData, setFormData] = useState({
    password: "",
    password_confirmation: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [passwordVisible, setPasswordVisible] = useState({
    password: false,
    confirmation: false,
  });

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

    if (!validateForm()) {
      toast.error("Veuillez corriger les erreurs du formulaire");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/auth/reset-password`,
        {
          token,
          password: formData.password,
          password_confirmation: formData.password_confirmation,
        }
      );

      toast.success(response.data.message || "Mot de passe réinitialisé !");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      const message = err.response?.data?.message || "Une erreur est survenue";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800">Nouveau mot de passe</h3>
        <p className="text-gray-600 text-sm mt-2">
          Entrez votre nouveau mot de passe
        </p>
      </div>

      <div className="relative">
        <InputField
          icon={Lock}
          type={passwordVisible.password ? "text" : "password"}
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Nouveau mot de passe"
          required
          hasError={!!errors.password}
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
      {errors.password && <p className="text-sm text-red-600">{errors.password}</p>}

      <div className="relative">
        <InputField
          icon={Lock}
          type={passwordVisible.confirmation ? "text" : "password"}
          name="password_confirmation"
          value={formData.password_confirmation}
          onChange={handleChange}
          placeholder="Confirmer le mot de passe"
          required
          hasError={!!errors.password_confirmation}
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
        <p className="text-sm text-red-600">{errors.password_confirmation}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-blue-800 text-white rounded-lg hover:bg-blue-900 disabled:opacity-50 transition-all duration-200 font-medium"
      >
        {loading ? "Réinitialisation..." : "Réinitialiser le mot de passe"}
      </button>
    </form>
  );
};

export default ResetPasswordForm;
// src/components/auth/forms/PasswordInput.jsx

import { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

const PasswordInput = ({ 
  value, 
  onChange, 
  onBlur, 
  placeholder = "Mot de passe",
  error,
  name = "password",
  required = true,
  autoComplete = "current-password"
}) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
        <input
          type={isVisible ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className={`
            w-full pl-10 pr-12 py-3 
            border rounded-lg 
            transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            placeholder:text-gray-400
            ${error 
              ? 'border-red-500 bg-red-50 text-red-900 placeholder:text-red-300' 
              : 'border-gray-300 bg-white hover:border-gray-400'
            }
          `}
        />
        <button
          type="button"
          onClick={() => setIsVisible(!isVisible)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
          aria-label={isVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        >
          {isVisible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
      {error && (
        <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
          <span className="text-red-500 font-bold">•</span>
          {error}
        </p>
      )}
    </div>
  );
};

export default PasswordInput;
// components/ConfirmationModal.jsx

import { X, AlertTriangle, CheckCircle, XCircle, Play, Lock, AlertCircle } from "lucide-react";
import { useEffect } from "react";

const ConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  type = "warning", // warning, success, danger, info
  confirmText = "Confirmer",
  cancelText = "Annuler",
  showInput = false,
  inputPlaceholder = "",
  inputValue = "",
  onInputChange = () => {}
}) => {
  
  // Fermer avec Échap
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Configuration des couleurs selon le type
  const typeConfig = {
    warning: {
      icon: AlertTriangle,
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
      buttonBg: "bg-yellow-600 hover:bg-yellow-700",
      borderColor: "border-yellow-200"
    },
    success: {
      icon: CheckCircle,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      buttonBg: "bg-green-600 hover:bg-green-700",
      borderColor: "border-green-200"
    },
    danger: {
      icon: XCircle,
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
      buttonBg: "bg-red-600 hover:bg-red-700",
      borderColor: "border-red-200"
    },
    info: {
      icon: AlertCircle,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      buttonBg: "bg-blue-600 hover:bg-blue-700",
      borderColor: "border-blue-200"
    },
    start: {
      icon: Play,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      buttonBg: "bg-purple-600 hover:bg-purple-700",
      borderColor: "border-purple-200"
    },
    close: {
      icon: Lock,
      iconBg: "bg-gray-100",
      iconColor: "text-gray-600",
      buttonBg: "bg-gray-600 hover:bg-gray-700",
      borderColor: "border-gray-200"
    }
  };

  const config = typeConfig[type] || typeConfig.warning;
  const Icon = config.icon;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div 
          className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full transform transition-all"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header avec icône */}
          <div className="relative p-6 pb-4">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="h-5 w-5 text-gray-400" />
            </button>

            <div className="flex flex-col items-center text-center">
              {/* Icône */}
              <div className={`${config.iconBg} rounded-full p-3 mb-4`}>
                <Icon className={`h-8 w-8 ${config.iconColor}`} />
              </div>

              {/* Titre */}
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {title}
              </h3>

              {/* Message */}
              <p className="text-sm text-gray-600 leading-relaxed">
                {message}
              </p>
            </div>
          </div>

          {/* Input optionnel (pour annulation avec raison) */}
          {showInput && (
            <div className="px-6 pb-4">
              <textarea
                value={inputValue}
                onChange={(e) => onInputChange(e.target.value)}
                placeholder={inputPlaceholder}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 p-6 pt-2 bg-gray-50 rounded-b-2xl">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className={`flex-1 px-4 py-2.5 text-sm font-medium text-white rounded-lg transition-colors ${config.buttonBg}`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
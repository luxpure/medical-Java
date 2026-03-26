// components/common/UI/ServiceNotificationToast.jsx
import { CheckCircle, Clock, X } from "lucide-react";
import { useEffect } from "react";

const ServiceNotificationToast = ({ notification, onClose }) => {
  useEffect(() => {
    // Auto-fermeture après 1 heure (3600000 ms)
    const timer = setTimeout(() => {
      onClose?.();
    }, 3600000); 

    return () => clearTimeout(timer);
  }, [onClose]);

  const typeConfig = {
    service_started: {
      icon: Clock,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      btnColor: "bg-purple-600 hover:bg-purple-700",
      title: "Service Démarré"
    },
    service_completed: {
      icon: CheckCircle,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      btnColor: "bg-green-600 hover:bg-green-700",
      title: "Service Terminé"
    }
  };

  const config = typeConfig[notification.type] || typeConfig.service_started;
  const Icon = config.icon;

  return (
    // Overlay pour centrer la modal au milieu de l'écran
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden transform animate-in zoom-in-95 duration-300">
        
        {/* Header avec bouton fermer discret */}
        <div className="flex justify-end p-2">
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Contenu Central */}
        <div className="px-6 pb-6 text-center">
          <div className={`${config.iconBg} mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4`}>
            <Icon className={`h-8 w-8 ${config.iconColor}`} />
          </div>

          <h3 className="text-xl font-bold text-gray-900 mb-2">
            {config.title}
          </h3>
          
          <p className="text-gray-600 mb-6">
            {notification.message}
          </p>

          {/* Badge Service ID */}
          <div className="inline-block px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-500 font-medium mb-6">
            Service #{notification.service_id} • {notification.time || "Maintenant"}
          </div>

          {/* Bouton OK */}
          <button
            onClick={onClose}
            className={`w-full py-3 px-4 rounded-xl text-white font-semibold shadow-lg shadow-opacity-20 transition-all active:scale-95 ${config.btnColor}`}
          >
            D'accord, compris
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceNotificationToast;
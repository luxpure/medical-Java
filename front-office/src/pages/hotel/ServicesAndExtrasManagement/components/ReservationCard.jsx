// components/ReservationCard.jsx

import { Calendar, Clock, Users, DollarSign, CheckCircle, XCircle, AlertCircle, MoreVertical } from "lucide-react";
import { useState, useRef, useEffect } from "react";

const ReservationCard = ({ 
  reservation, 
  onViewDetails,
  onConfirm,
  //onAssignStaff,
  onPayment,
  onFactureALaChambre,
  onCancel,
  onStart,
  onComplete,
  onClose,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  const {
    id,
    service,
    service_date,
    service_time,
    quantity,
    final_price,
    status,
    payment_status,
    special_requests,
  } = reservation;
  // Fermer le menu si clic à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const statusConfig = {
  pending: {
    label: "En attente",
    bg: "bg-yellow-100",
    text: "text-yellow-800",
    icon: AlertCircle,
  },
  confirmed: {
    label: "Confirmée",
    bg: "bg-blue-100",
    text: "text-blue-800",
    icon: CheckCircle,
  },
  in_progress: { // ✅ NOUVEAU
    label: "En cours",
    bg: "bg-purple-100",
    text: "text-purple-800",
    icon: Clock,
  },
  completed: {
    label: "Terminée",
    bg: "bg-green-100",
    text: "text-green-800",
    icon: CheckCircle,
  },
  closed: { // ✅ NOUVEAU
    label: "Clôturée",
    bg: "bg-gray-100",
    text: "text-gray-800",
    icon: CheckCircle,
  },
  cancelled: {
    label: "Annulée",
    bg: "bg-red-100",
    text: "text-red-800",
    icon: XCircle,
  },
};

  const paymentStatusConfig = {
  unpaid: { label: "Non payé", color: "text-red-600" },
  partial: { label: "Partiel", color: "text-orange-600" },
  charged_to_room: { label: "Facturé chambre", color: "text-blue-600" }, // ✅ NOUVEAU
  paid: { label: "Payé", color: "text-green-600" },
  refunded: { label: "Remboursé", color: "text-gray-600" }, // ✅ NOUVEAU
};

  const currentStatus = statusConfig[status] || statusConfig.pending;
  const StatusIcon = currentStatus.icon;
  const paymentInfo = paymentStatusConfig[payment_status] || paymentStatusConfig.unpaid;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 overflow-hidden">
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {service?.name || "Service"}
            </h3>
            <p className="text-sm text-gray-500">
              #{id}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Badge statut */}
            <span className={`
              px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1
              ${currentStatus.bg} ${currentStatus.text}
            `}>
              <StatusIcon className={`h-3 w-3 ${status === 'in_progress' ? 'animate-pulse' : ''}`} />
              {currentStatus.label}
            </span>

            {/* Menu actions */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-all"
              >
                <MoreVertical className="h-5 w-5 text-gray-600" />
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                  <button
                    onClick={() => {
                      onViewDetails(reservation);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-all"
                  >
                    Voir détails
                  </button>

                  {/*{(status === 'pending' || status === 'confirmed') && (
                    <button
                      onClick={() => {
                        onAssignStaff(reservation);
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-indigo-600 hover:bg-indigo-50 transition-all"
                    >
                      {reservation.staff_assigned ? 'Changer personnel' : 'Assigner personnel'}
                    </button>
                  )}*/}

                  {/* ✅ MODIFIER : Afficher si personnel assigné ou non */}
                  {status === 'pending' && (
                    <>
                        <button
                          onClick={() => {
                            onConfirm(id);
                            setShowMenu(false);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-blue-600 hover:bg-blue-50 transition-all"
                        >
                          Confirmer
                        </button>
                      
                    </>
                  )}

                  {/* ✅ NOUVEAU : Action "Démarrer" pour statut confirmed */}
                  {status === 'confirmed' && (
                    <button
                      onClick={() => {
                        onStart?.(id); // Appeler onStart si fourni
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-purple-600 hover:bg-purple-50 transition-all"
                    >
                      Démarrer
                    </button>
                  )}

                  {/* ✅ MODIFIER : Complete seulement si in_progress */}
                  {status === 'in_progress' && (
                    <button
                      onClick={() => {
                        onComplete(id);
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-green-600 hover:bg-green-50 transition-all"
                    >
                      Marquer terminé
                    </button>
                  )}

                  {/* Clôturer si completed */}
                  {status === 'completed' && (
                    <>
                      <div className="border-t border-gray-200 my-1" />
                      
                      {/* Afficher les options de paiement SEULEMENT si non payé */}
                      {!['paid', 'charged_to_room'].includes(payment_status) && (
                        <>
                          <button
                            onClick={() => { onPayment(reservation); setShowMenu(false); }}
                            className="w-full px-4 py-2 text-left text-sm text-green-600 hover:bg-green-50"
                          >
                            💰 Enregistrer paiement
                          </button>

                          {reservation.client_type === 'guest' && (
                            <button
                              onClick={() => { onFactureALaChambre?.(reservation.id); setShowMenu(false); }}
                              className="w-full px-4 py-2 text-left text-sm text-indigo-600 hover:bg-indigo-50"
                            >
                              🏨 Facturer à la chambre
                            </button>
                          )}
                        </>
                      )}

                      {/* Le bouton Clôturer devient optionnel/sécurité car c'est maintenant automatique */}
                      {['paid', 'charged_to_room'].includes(payment_status) && status !== 'closed' && (
                        <button
                          onClick={() => { onClose(id); setShowMenu(false); }}
                          className="w-full px-4 py-2 text-left text-sm text-gray-600 hover:bg-gray-50 font-bold"
                        >
                          🔒 Clôturer manuellement
                        </button>
                      )}
                    </>
                  )}

                  {/* ✅ MODIFIER : Annulation seulement si pending ou confirmed */}
                  {(status === 'pending' || status === 'confirmed') && (
                    <button
                      onClick={() => {
                        onCancel(id);
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-all"
                    >
                      Annuler
                    </button>
                  )}
                </div>
              )}
              {/*{reservation.assigned_staff && (
                <div className="pt-3 border-t border-gray-200 mt-3">
                  <p className="text-xs text-gray-500 mb-1">Personnel assigné :</p>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <p className="text-sm font-medium text-gray-700">
                      {reservation.assigned_staff.name || reservation.assigned_staff.prenom}
                    </p>
                  </div>
                </div>
              )}*/}
            </div>
          </div>
        </div>

        {/* Informations */}
        <div className="space-y-3 mb-4">
          {/* Date & Heure */}
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span>{new Date(service_date).toLocaleDateString('fr-FR')}</span>
            </div>
            {service_time && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-400" />
                <span>{service_time.substring(0, 5)}</span>
              </div>
            )}
          </div>

          {/* Quantité */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Users className="h-4 w-4 text-gray-400" />
            <span>{quantity} personne{quantity > 1 ? 's' : ''}</span>
          </div>

          {/* Prix */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <DollarSign className="h-4 w-4 text-gray-400" />
              <span className="font-semibold text-gray-900">{final_price} MAD</span>
            </div>
            <span className={`text-sm font-medium ${paymentInfo.color}`}>
              {paymentInfo.label}
            </span>
          </div>
        </div>

        {/* Demandes spéciales */}
        {special_requests && (
          <div className="pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500 mb-1">Demandes spéciales :</p>
            <p className="text-sm text-gray-700 line-clamp-2">{special_requests}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReservationCard;
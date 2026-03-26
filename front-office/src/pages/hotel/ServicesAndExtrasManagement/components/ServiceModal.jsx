// components/ServiceModal.jsx

import { X, Clock, Users, DollarSign, Calendar, Info, Star } from "lucide-react";

const ServiceModal = ({ service, isOpen, onClose, onBookNow }) => {
  if (!isOpen || !service) return null;

  const {
    name,
    description,
    category,
    price,
    duration,
    max_quantity,
    is_active,
    available_days,
    available_hours,
    image_url,
    cancellation_policy,
  } = service;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header avec image */}
        <div className="relative h-64 bg-gradient-to-br from-blue-100 to-blue-50">
          {image_url ? (
            <img
              src={image_url}
              alt={name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Star className="h-24 w-24 text-blue-300" />
            </div>
          )}
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-all"
          >
            <X className="h-6 w-6 text-gray-600" />
          </button>

          {category && (
            <div className="absolute bottom-4 left-4">
              <span className="px-4 py-2 bg-white/90 backdrop-blur-sm rounded-full text-sm font-medium text-gray-700">
                {category.name}
              </span>
            </div>
          )}
        </div>

        {/* Contenu */}
        <div className="p-6">
          {/* Titre & Prix */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{name}</h2>
              {description && (
                <p className="text-gray-600">{description}</p>
              )}
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-blue-600">{price} MAD</div>
              {duration && (
                <div className="text-sm text-gray-500">/ {duration} min</div>
              )}
            </div>
          </div>

          {/* Informations détaillées */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* Durée */}
            {duration && (
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Clock className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm text-gray-500">Durée</div>
                  <div className="font-semibold text-gray-900">{duration} minutes</div>
                </div>
              </div>
            )}

            {/* Capacité */}
            {max_quantity && (
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Users className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <div className="text-sm text-gray-500">Capacité max</div>
                  <div className="font-semibold text-gray-900">{max_quantity} personnes</div>
                </div>
              </div>
            )}
          </div>

          {/* Jours disponibles */}
          {available_days && available_days.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-gray-600" />
                Jours disponibles
              </h3>
              <div className="flex flex-wrap gap-2">
                {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => {
                  const isAvailable = available_days.includes(day);
                  const dayNames = {
                    monday: 'Lun',
                    tuesday: 'Mar',
                    wednesday: 'Mer',
                    thursday: 'Jeu',
                    friday: 'Ven',
                    saturday: 'Sam',
                    sunday: 'Dim'
                  };

                  return (
                    <span
                      key={day}
                      className={`
                        px-3 py-1 rounded-full text-sm font-medium
                        ${isAvailable
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-400'
                        }
                      `}
                    >
                      {dayNames[day]}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Horaires disponibles */}
          {available_hours && available_hours.start && available_hours.end && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Clock className="h-5 w-5 text-gray-600" />
                Horaires
              </h3>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-center gap-3 text-gray-700">
                  <span className="font-semibold">{available_hours.start}</span>
                  <span>→</span>
                  <span className="font-semibold">{available_hours.end}</span>
                </div>
              </div>
            </div>
          )}

          {/* Politique d'annulation */}
          {cancellation_policy && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Info className="h-5 w-5 text-gray-600" />
                Politique d'annulation
              </h3>
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-gray-700">{cancellation_policy}</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-medium"
            >
              Fermer
            </button>
            <button
              onClick={() => {
                onBookNow(service);
                onClose();
              }}
              disabled={!is_active}
              className={`
                flex-1 px-6 py-3 rounded-lg transition-all font-medium
                ${is_active
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }
              `}
            >
              {is_active ? 'Réserver maintenant' : 'Service indisponible'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceModal;
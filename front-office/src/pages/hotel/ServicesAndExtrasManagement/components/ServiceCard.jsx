// components/ServiceCard.jsx

import { Clock, Users, DollarSign, MoreVertical, Edit, Trash2, Power, Star,Tag } from "lucide-react";
import { useState } from "react";

const ServiceCard = ({ 
  service, 
  onViewDetails, 
  onBookNow,
  onEdit,
  onDelete,
  onToggleStatus,
  onTogglePopular
}) => {
  const [showMenu, setShowMenu] = useState(false);
const API_BASE_URL = import.meta.env.VITE_STORAGE_URL ;
  const {
    services_id,
    name,
    description,
    category,
    price,
    currency = 'MAD',
    duration,
    max_quantity,
    is_active,
    is_popular,
    images,
  } = service;

  // Récupérer la première image
  console.log('service :',service );
const imageUrl =`${API_BASE_URL}/${service.images}`

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 overflow-hidden group">
      {/* Image */}
      <div className="relative h-48 bg-gradient-to-br from-blue-100 to-blue-50 ">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Tag className="h-16 w-16 text-blue-300" />
          </div>
        )}
        
        {/* Menu actions */}
        <div className="absolute top-3 right-3">
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-all shadow-sm"
            >
              <MoreVertical className="h-4 w-4 text-gray-700" />
            </button>

            {/* Dropdown menu */}
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                {onEdit && (
                  <button
                    onClick={() => {
                      onEdit(service);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Edit className="h-4 w-4" />
                    Modifier
                  </button>
                )}
                
                {onToggleStatus && (
                  <button
                    onClick={() => {
                      onToggleStatus(services_id);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Power className="h-4 w-4" />
                    {is_active ? 'Désactiver' : 'Activer'}
                  </button>
                )}

                {onTogglePopular && (
                  <button
                    onClick={() => {
                      onTogglePopular(services_id);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Star className="h-4 w-4" />
                    {is_popular ? 'Retirer des populaires' : 'Marquer populaire'}
                  </button>
                )}

                {onDelete && (
                  <>
                    <div className="border-t border-gray-200 my-1" />
                    <button
                      onClick={() => {
                        onDelete(services_id);
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      Supprimer
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Badge statut */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`
            px-3 py-1 rounded-full text-xs font-medium
            ${is_active 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
            }
          `}>
            {is_active ? 'Actif' : 'Inactif'}
          </span>

          {is_popular && (
            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium flex items-center gap-1">
              <Star className="h-3 w-3 fill-current" />
              Populaire
            </span>
          )}
        </div>

        {/* Badge catégorie */}
        {category && (
          <div className="absolute bottom-3 left-3">
            <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-gray-700">
              {category.label || category.name}
            </span>
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="p-5">
        {/* Titre */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
          {name}
        </h3>

        {/* Description */}
        {description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {description}
          </p>
        )}

        {/* Infos */}
        <div className="space-y-2 mb-4">
          {/* Prix */}
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="h-4 w-4 text-gray-400" />
            <span className="text-gray-700">
              <span className="font-semibold text-blue-600">{price} {currency}</span>
              {duration && <span className="text-gray-500"> / {duration} min</span>}
            </span>
          </div>

          {/* Durée */}
          {duration && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="h-4 w-4 text-gray-400" />
              <span>{duration} minutes</span>
            </div>
          )}

          {/* Capacité */}
          {max_quantity && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Users className="h-4 w-4 text-gray-400" />
              <span>Jusqu'à {max_quantity} personnes</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onViewDetails(service)}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all text-sm font-medium"
          >
            Détails
          </button>
          <button
            onClick={() => onBookNow(service)}
            disabled={!is_active}
            className={`
              flex-1 px-4 py-2 rounded-lg transition-all text-sm font-medium
              ${is_active
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            Réserver
          </button>
        </div>
      </div>

      {/* Click outside to close menu */}
      {showMenu && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowMenu(false)}
        />
      )}
    </div>
  );
};

export default ServiceCard;
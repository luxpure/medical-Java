import React, { memo } from 'react';
import { Plus, Minus, X, Clock, Calendar } from 'lucide-react';
import { CATEGORY_ICONS } from '../../../../../../../utils/constants/serviceConstants';

const ServiceCard = memo(({ 
  service, 
  isSelected, 
  selectedExtra, 
  onToggle, 
  onUpdateQuantity,
  formatCurrency 
}) => {
  const Icon = CATEGORY_ICONS[service.categoryName] || CATEGORY_ICONS.default;
  const showQuantityControls = isSelected && selectedExtra;
  
  return (
    <div className="relative h-full flex flex-col">
      {/* Badges overlay */}
      {service.isPopular && (
        <div className="absolute -top-2 -left-2 z-20">
          <div className="relative transform -rotate-12">
            {/* Badge principal avec effet ticket */}
            <div className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 
                          text-white text-xs font-bold tracking-wide shadow-lg">
              <span className="relative z-10 drop-shadow-sm">POPULAIRE</span>
              
              {/* Triangle de fin style ticket */}
              <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-0 h-0 
                            border-l-[8px] border-l-amber-600 
                            border-y-[8px] border-y-transparent"></div>
              
              {/* Effet de découpe début */}
              <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-0 h-0 
                            border-r-[8px] border-r-amber-600 
                            border-y-[8px] border-y-transparent"></div>
            </div>
            
            {/* Ombre portée */}
            <div className="absolute inset-0 bg-amber-600/30 blur-sm -z-10 
                          transform translate-y-0.5"></div>
          </div>
        </div>
      )}

      {/* Carte principale */}
      <div className={`
        flex-1 rounded-xl border-2 transition-all duration-300 
        hover:shadow-lg overflow-hidden flex flex-col h-full
        ${isSelected 
          ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-white shadow-md' 
          : 'border-gray-200 bg-white hover:border-gray-300'
        }
      `}>
        <div className="p-5 space-y-4 flex-1">
          {/* En-tête */}
          <div className="flex items-start gap-3">
            <div className={`
              p-2 rounded-lg flex-shrink-0 mt-1
              ${isSelected ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}
            `}>
              <Icon className="w-5 h-5" />
            </div>
            
            <div className="min-w-0 flex-1">
              <h4 className="font-semibold text-gray-800 line-clamp-1 mb-2">
                {service.name}
              </h4>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-lg font-bold text-blue-600">
                    {formatCurrency(service.price, service.currency)}
                  </span>
                  {service.perPerson && (
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                      /personne
                    </span>
                  )}
                </div>
                
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded capitalize">
                  {service.category}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 line-clamp-2 min-h-[2.5rem]">
            {service.description}
          </p>

          {/* Informations supplémentaires */}
          <div className="space-y-2 pt-2">
            {service.duration && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{service.duration} minutes</span>
              </div>
            )}
            
            {service.availableDays?.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">
                  {service.availableDays.slice(0, 3).join(', ')}
                  {service.availableDays.length > 3 && '...'}
                </span>
              </div>
            )}
          </div>

          {/* Contrôles de quantité (si sélectionné) */}
          {showQuantityControls && (
            <div className="pt-4 mt-4 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">Quantité:</span>
                  <span className="text-xs text-gray-500">
                    (max: {service.maxQuantity})
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onUpdateQuantity(service.id, -1)}
                    disabled={selectedExtra.quantity <= 1}
                    className={`
                      p-1.5 rounded-lg transition-colors disabled:opacity-50
                      ${selectedExtra.quantity <= 1 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:scale-95'
                      }
                    `}
                    aria-label="Diminuer la quantité"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  
                  <span className="w-10 text-center font-bold text-gray-800 text-lg">
                    {selectedExtra.quantity}
                  </span>
                  
                  <button
                    onClick={() => onUpdateQuantity(service.id, 1)}
                    disabled={selectedExtra.quantity >= service.maxQuantity}
                    className={`
                      p-1.5 rounded-lg transition-colors disabled:opacity-50
                      ${selectedExtra.quantity >= service.maxQuantity
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:scale-95'
                      }
                    `}
                    aria-label="Augmenter la quantité"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Sous-total:</span>
                  <span className="text-lg font-bold text-green-600">
                    {formatCurrency(selectedExtra.total, service.currency)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bouton d'action */}
        <div className="px-5 pb-5 mt-auto">
          <button
            onClick={() => onToggle(service)}
            disabled={!service.isActive}
            className={`
              w-full flex items-center justify-center gap-2 py-3 rounded-lg 
              font-medium transition-all duration-200 disabled:opacity-50 
              disabled:cursor-not-allowed active:scale-[0.98]
              ${isSelected
                ? 'bg-gradient-to-r from-red-50 to-red-100 text-red-700 hover:from-red-100 hover:to-red-200 border-2 border-red-200'
                : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-indigo-800 shadow-md hover:shadow-lg'
              }
            `}
            aria-label={isSelected ? `Retirer ${service.name}` : `Ajouter ${service.name}`}
          >
            {isSelected ? (
              <>
                <X className="w-4 h-4" />
                <span className="font-semibold">Retirer</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span className="font-semibold">Ajouter</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

ServiceCard.displayName = 'ServiceCard';

export default ServiceCard;
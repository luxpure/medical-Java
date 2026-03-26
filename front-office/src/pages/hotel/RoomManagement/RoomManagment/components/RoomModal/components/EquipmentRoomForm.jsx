import React, { memo, useMemo } from 'react';
import { Zap, Loader, CheckCircle, Wifi, Tv, Coffee, Bath } from 'lucide-react';

const EquipmentRoomForm = memo(({ formData, onEquipmentToggle, equipements, loadingEquipments }) => {
  
  // 🔥 Icônes mémoïsées pour les équipements
  const getEquipmentIcon = useMemo(() => {
    const iconMap = {
      'wifi': Wifi,
      'télévision': Tv,
      'climatisation': Coffee,
      'salle de bain': Bath,
      'tv': Tv,
      'climatiseur': Coffee,
    };
    
    return (equipmentName) => {
      const IconComponent = iconMap[equipmentName.toLowerCase()] || Zap;
      return <IconComponent className="h-5 w-5 text-blue-600" />;
    };
  }, []);

  if (loadingEquipments) {
    return (
      <div className="flex items-center justify-center py-12 border-2 border-dashed border-gray-200 rounded-2xl bg-gradient-to-r from-gray-50 to-gray-100">
        <Loader className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-3 text-lg font-medium text-gray-700">Chargement des équipements...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* En-tête */}
      <div className="text-center mb-6">
        <Zap className="h-12 w-12 text-yellow-500 mx-auto mb-3" />
        <h3 className="text-xl font-bold text-gray-900">Équipements de la chambre</h3>
        <p className="text-gray-600 mt-2">Sélectionnez les équipements disponibles</p>
        
        {/* Compteur d'équipements sélectionnés */}
        <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full">
          <span className="text-sm font-medium text-blue-700">
            {formData.equipements.length} équipement(s) sélectionné(s)
          </span>
        </div>
      </div>

      {/* Grille des équipements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {equipements.map((equipement) => {
          const isSelected = formData.equipements.includes(equipement.id);
          
          return (
            <label
              key={equipement.id}
              className={`flex items-center space-x-4 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-300 transform hover:scale-[1.02] ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 shadow-lg shadow-blue-500/20'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onEquipmentToggle(equipement.id)}
                className="w-5 h-5 text-blue-600 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 transition-colors duration-200"
              />
              
              {getEquipmentIcon(equipement.nom)}
              
              <span className={`font-medium flex-1 ${
                isSelected ? 'text-blue-900' : 'text-gray-700'
              }`}>
                {equipement.nom}
              </span>
              
              {isSelected && (
                <CheckCircle className="h-5 w-5 text-green-500 animate-pulse" />
              )}
            </label>
          );
        })}
      </div>

      {/* Message si aucun équipement */}
      {equipements.length === 0 && !loadingEquipments && (
        <div className="text-center py-8 text-gray-500">
          <Zap className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p>Aucun équipement disponible</p>
        </div>
      )}
    </div>
  );
});

EquipmentRoomForm.displayName = 'EquipmentRoomForm';

export default EquipmentRoomForm;
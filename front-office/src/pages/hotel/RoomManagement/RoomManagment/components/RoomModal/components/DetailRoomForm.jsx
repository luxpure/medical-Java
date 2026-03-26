// components/hotel/RoomManagement/components/RoomModal/DetailRoomForm.jsx
import React, { memo } from 'react';
import { Bed, Star, Users, DollarSign, Ruler, CheckCircle, ChevronDown, Loader } from 'lucide-react';

const DetailRoomForm = memo(({ formData, onFieldChange, typesChambre, loadingTypes }) => {

  // 🔥 Handler optimisé pour les champs
 const handleInputChange = (field) => (e) => {
  const rawValue = e.target.value;
  
  // Si c'est un nombre
  if (e.target.type === 'number') {
    // 1. Permettre de vider le champ (pour éviter le 0250)
    if (rawValue === '') {
      onFieldChange(field, ''); 
      return;
    }
    
    // 2. Convertir en nombre proprement
    const value = parseFloat(rawValue);
    onFieldChange(field, value);
  } else {
    // Pour les textes et selects
    onFieldChange(field, rawValue);
  }
};

  // 🔥 Configuration des champs pour éviter la répétition
  const fieldConfigs = [
    {
      field: 'numero_chambre',
      label: 'Numéro de chambre',
      icon: Bed,
      iconColor: 'text-blue-600',
      type: 'text',
      placeholder: 'ex: 101 (Chambre prestige)',
      required: true
    },
    {
      field: 'type_chambre_id',
      label: 'Type de chambre',
      icon: Star,
      iconColor: 'text-yellow-500',
      type: 'select',
      options: typesChambre,
      loading: loadingTypes,
      required: true
    },
    {
      field: 'capacite',
      label: 'Capacité (personnes)',
      icon: Users,
      iconColor: 'text-green-600',
      type: 'number',
      min: 1,
      max: 10,
      required: true
    },
    {
      field: 'prix_nuitee',
      label: 'Prix par nuit (€)',
      icon: DollarSign,
      iconColor: 'text-emerald-600',
      type: 'number',
      step: '0.01',
      min: 0,
      required: true
    },
    {
      field: 'superficie',
      label: 'Superficie (m²)',
      icon: Ruler,
      iconColor: 'text-purple-600',
      type: 'number',
      min: 0,
      required: true
    },
    {
      field: 'statut',
      label: 'Statut',
      icon: CheckCircle,
      iconColor: 'text-blue-600',
      type: 'select',
      options: [
        { value: 'disponible', label: '🟢 Disponible' },
        { value: 'reservee', label: '🟡 Réservée' },
        { value: 'occupée', label: '🔴 Occupée' },
        { value: 'maintenance', label: '🟠 Maintenance' },
        { value: 'nettoyage', label: '🟠nettoyage' }
      ],
      required: true
    }
  ];

  const renderField = (config) => {
    const IconComponent = config.icon;

    return (
      <div key={config.field} className="group">
        <label className="block text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <IconComponent className={`h-4 w-4 ${config.iconColor}`} />
          {config.label}
          {config.required && <span className="text-red-500">*</span>}
        </label>

        <div className="relative transform transition-transform duration-300 group-hover:scale-[1.02]">
          {/* Loading State */}
          {config.loading && (
            <div className="flex items-center justify-center py-4 border-2 border-gray-200 rounded-2xl bg-gradient-to-r from-gray-50 to-gray-100">
              <Loader className="h-5 w-5 animate-spin text-blue-600" />
              <span className="ml-3 text-gray-600 font-medium">Chargement...</span>
            </div>
          )}

          {/* Icon */}
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
            <IconComponent className={`h-5 w-5 text-gray-400 transition-colors duration-300 group-hover:${config.iconColor}`} />
          </div>

          {/* Input Fields */}
          {!config.loading && config.type === 'select' ? (
            <>
              <select
                value={formData[config.field]}
                onChange={handleInputChange(config.field)}
                className="w-full pl-12 pr-12 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white appearance-none shadow-sm transition-all duration-300"
                required={config.required}
              >
                <option value="">Choisissez...</option>
                {config.options.map((option) => (
                  <option key={option.value || option.id} value={option.value || option.id}>
                    {option.nom}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
                <ChevronDown className="h-5 w-5 text-gray-400" />
              </div>
            </>
          ) : !config.loading && (
            <input
              type={config.type}
              value={formData[config.field]}
              onChange={handleInputChange(config.field)}
              className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm transition-all duration-300"
              placeholder={config.placeholder}
              min={config.min}
              max={config.max}
              step={config.step}
              required={config.required}
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fieldConfigs.map(renderField)}
      </div>
    </div>
  );
});

DetailRoomForm.displayName = 'DetailRoomForm';

export default DetailRoomForm;
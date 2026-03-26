import React, { memo, useCallback } from 'react';
import { MapPin, Phone, Mail, Globe } from 'lucide-react';

const ContactLocationSection = memo(({ agencyData, isEditing, onInputChange }) => {
  const handleInputChange = useCallback((field, value) => {
    onInputChange(field, value);
  }, [onInputChange]);

  const InputField = useCallback(({ label, field, type = 'text', icon: Icon, rows }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
        {Icon && <Icon size={16} />}
        {label}
      </label>
      {isEditing ? (
        type === 'textarea' ? (
          <textarea
            value={agencyData[field] || ''}
            onChange={(e) => handleInputChange(field, e.target.value)}
            rows={rows}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
          />
        ) : (
          <input
            type={type}
            value={agencyData[field] || ''}
            onChange={(e) => handleInputChange(field, e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        )
      ) : (
        <p className="px-4 py-3 bg-gray-50 rounded-xl font-medium">
          {agencyData[field] || 'Non renseigné'}
        </p>
      )}
    </div>
  ), [agencyData, isEditing, handleInputChange]);

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
        <MapPin className="text-green-600" />
        Contact & Localisation
      </h2>
      
      <div className="space-y-6">
        <InputField 
          label="Adresse du Siège" 
          field="adresse_siege" 
          type="textarea" 
          rows={2} 
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Ville" field="ville" />
          <InputField label="Code Postal" field="code_postal" />
          <InputField label="Pays" field="pays" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Téléphone" field="telephone" type="tel" icon={Phone} />
          <InputField label="Email Commercial" field="email_commercial" type="email" icon={Mail} />
        </div>

        <InputField label="Site Web" field="site_web" type="url" icon={Globe} />
      </div>
    </div>
  );
});

ContactLocationSection.displayName = 'ContactLocationSection';

export default ContactLocationSection;
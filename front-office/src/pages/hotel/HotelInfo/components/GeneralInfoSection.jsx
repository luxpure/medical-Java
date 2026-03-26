import { memo, useMemo } from 'react';
import { Star, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { GENERAL_FIELDS } from '../../../../utils/constants/fieldConfigs';
import FieldRenderer from './FieldRenderer';

const GeneralInfoSection = memo(({ hotelData, isEditing, onInputChange }) => {
  const fields = useMemo(() => GENERAL_FIELDS, []);

  const handleFieldChange = (key, value) => {
    const event = { target: { name: key, value } };
    onInputChange(event);
  };

  return (
    <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-semibold text-gray-900 mb-6 pb-3 border-b border-gray-100 flex items-center">
        <span>Informations générales</span>
        {isEditing && (
          <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">Modification</span>
        )}
      </h3>
      
      {/* ✅ GRID AVEC 2 COLONNES POUR ALIGNER LES CHAMPS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map((field) => (
          <div key={field.key} className={field.span}> {/* ✅ UTILISE field.span POUR LA LARGEUR */}
            <FieldRenderer
              field={field}
              value={hotelData?.[field.key]}
              onChange={handleFieldChange}
              disabled={!isEditing}
              data={hotelData}
            />
          </div>
        ))}
      </div>
    </div>
  );
});

GeneralInfoSection.displayName = 'GeneralInfoSection';
export default GeneralInfoSection;
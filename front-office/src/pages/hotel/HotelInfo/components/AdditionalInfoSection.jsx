import { memo, useMemo } from 'react';
import { ADDITIONAL_FIELDS, FIELD_CATEGORIES } from '../../../../utils/constants/fieldConfigs';
import FieldRenderer from './FieldRenderer';

const AdditionalInfoSection = memo(({ hotelData, isEditing, onInputChange }) => {
  const fields = useMemo(() => ADDITIONAL_FIELDS, []);
  const categories = useMemo(() => FIELD_CATEGORIES, []);
  const handleFieldChange = (key, value) => {
    const event = { target: { name: key, value } };
    onInputChange(event);
  };

  const getCategoryFields = (category) => fields.filter(field => field.category === category);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
      <h3 className="text-xl font-semibold text-gray-900 mb-6 pb-3 border-b border-gray-100 flex items-center">
        <span>Informations Complémentaires</span>
        {isEditing && (
          <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">Configuration avancée</span>
        )}
      </h3>

      <div className="space-y-8">
        {Object.entries(categories).map(([categoryKey, category]) => {
          const categoryFields = getCategoryFields(categoryKey);
          if (categoryFields.length === 0) return null;

          return (
            <div key={categoryKey} className="border border-gray-200 rounded-xl p-5 bg-gradient-to-r from-gray-50 to-white">
              <h4 className={`text-lg font-semibold mb-4 text-${category.color}-700 flex items-center`}>
                <span className={`w-3 h-3 bg-${category.color}-500 rounded-full mr-3`}></span>
                {category.title}
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categoryFields.map((field) => (
                  <div key={field.key} className={field.span}>
                    <FieldRenderer
                      field={field}
                      value={hotelData?.[field.key]}
                      onChange={handleFieldChange}
                      disabled={!isEditing}
                      data={hotelData}
                    />
                    {field.key === 'latitude' && hotelData?.latitude && hotelData?.longitude && (
                      <a 
                        href={`https://maps.google.com/?q=${hotelData.latitude},${hotelData.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:text-blue-800 mt-1 inline-block"
                      >
                        📍 Voir sur Google Maps
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {isEditing && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <h5 className="font-semibold text-blue-800 mb-2">💡 Aide pour les coordonnées GPS</h5>
          <p className="text-sm text-blue-700">
            Pour obtenir la latitude et longitude de votre hôtel : 
            <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer" className="underline ml-1">
              Ouvrir Google Maps
            </a>
            , faites un clic droit sur votre hôtel et copiez les coordonnées.
          </p>
        </div>
      )}
    </div>
  );
});

AdditionalInfoSection.displayName = 'AdditionalInfoSection';
export default AdditionalInfoSection;
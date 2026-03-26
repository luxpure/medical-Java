import { memo } from 'react';
import { Wallet } from 'lucide-react';

const FieldRenderer = memo(({ field, value, onChange, disabled, data }) => {
  if (field.condition && !data?.[field.condition]) return null;

  // ✅ RENDER ICON CORRECTEMENT
  const renderIcon = () => {
    if (field.iconComponent) {
      const IconComponent = field.iconComponent;
      return <IconComponent className={field.iconClass || "w-4 h-4 mr-1"} />;
    }
    return field.icon || null;
  };

  const commonProps = {
    name: field.key,
    value: value ?? '',
    onChange: (e) => onChange(field.key, e.target.value),
    disabled,
    className: `w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed transition-all ${
      field.type === 'checkbox' ? 'w-5 h-5' : ''
    }`
  };

  const handlePaymentMethodChange = (methodValue, isChecked) => {
    const currentValues = Array.isArray(value) ? value : (value || []);
    const newValues = isChecked 
      ? [...currentValues, methodValue] 
      : currentValues.filter(val => val !== methodValue); // ✅ CORRECTION: currentValues au lieu de current
    
    onChange(field.key, newValues);
  };

  const renderFieldContent = () => {
    switch (field.type) {
      case 'select':
        return (
          <select {...commonProps}>
            <option value="">Sélectionner...</option>
            {field.options?.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        );
      
      case 'checkbox':
        return <input type="checkbox" checked={!!value} {...commonProps} />;
      
      case 'textarea':
        return (
          <textarea 
            {...commonProps} 
            rows={field.rows || 8} 
            placeholder={field.placeholder}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed transition-all resize-vertical"
          />
        );
      
      case 'number':
        return <input type="number" {...commonProps} step={field.step} min={field.min} max={field.max} placeholder={field.placeholder} />;
      
      case 'payment-methods':
        const currentValues = Array.isArray(value) ? value : (value || []);
        
        return (
          <div className="space-y-3">
            {field.options.map(option => (
              <label key={option.value} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentValues.includes(option.value)}
                  onChange={(e) => handlePaymentMethodChange(option.value, e.target.checked)}
                  disabled={disabled}
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                />
                <span className="text-sm font-medium text-gray-700">{option.label}</span>
              </label>
            ))}
            
            {!disabled && currentValues.length === 0 && (
              <p className="text-sm text-gray-500 italic">Aucun moyen de paiement sélectionné</p>
            )}
          </div>
        );

      default:
        return <input type={field.type} {...commonProps} placeholder={field.placeholder} />;
    }
  };

  return (
    <>
      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
        {renderIcon()} {/* ✅ UTILISER LA FONCTION renderIcon */}
        {field.label}
        {field.type === 'checkbox' && (
          <span className="ml-2 text-xs text-gray-500">{value ? 'Oui' : 'Non'}</span>
        )}
      </label>
      {renderFieldContent()}
    </>
  );
});

export default FieldRenderer;
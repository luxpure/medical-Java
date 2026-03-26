import React from 'react';

/**
 * Champ input générique avec icône + gestion d’erreur
 */
const InputField = React.memo(({
  icon: Icon,
  label,
  value,
  onChange,
  onBlur,
  type = 'text',
  required = true,
  placeholder = '',
  error,
  touched
}) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon className="h-5 w-5 text-gray-400" />
          </div>
        )}

        <input
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className={`
            w-full ${Icon ? 'pl-10' : 'pl-4'} pr-4 py-3 border rounded-xl
            focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all
            ${touched && error ? 'border-red-500 bg-red-50' : 'border-gray-300'}
          `}
        />
      </div>

      {touched && error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
});

export default InputField;

// components/InputField.jsx

export const InputField = ({ 
  label, 
  id, 
  type = "text", 
  value, 
  onChange, 
  error, 
  touched,
  required,
  options,
  maxLength,
  showCounter,
  ...props // ✅ Récupérer data-error
}) => {
  const inputClasses = `
    w-full px-4 py-2 border rounded-lg transition-all
    ${error && touched ? 'border-red-500 bg-red-50' : 'border-gray-300'}
    focus:outline-none focus:ring-2 
    ${error && touched ? 'focus:ring-red-500' : 'focus:ring-blue-500'}
  `;

  return (
    <div className="space-y-2" {...props}> {/* ✅ Passer data-error au div parent */}
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {type === "select" ? (
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputClasses}
        >
          <option value="">Sélectionner...</option>
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <div className="relative">
          <textarea
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={inputClasses}
            rows={4}
            maxLength={maxLength}
          />
          {showCounter && maxLength && (
            <div className="text-xs text-gray-500 mt-1 text-right">
              {value?.length || 0} / {maxLength}
            </div>
          )}
        </div>
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputClasses}
        />
      )}

      {/* Message d'erreur */}
      {error && touched && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <span>⚠️</span>
          {error}
        </p>
      )}
    </div>
  );
};
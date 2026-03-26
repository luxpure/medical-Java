// src/components/auth/forms/InputField.jsx

const InputField = ({ 
  icon: Icon, 
  type = "text", 
  name, 
  value, 
  onChange, 
  onBlur,
  placeholder, 
  required = false,
  hasError = false,
  autoComplete,
  disabled = false
}) => {
  return (
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
      )}
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        disabled={disabled}
        className={`
          w-full ${Icon ? 'pl-10' : 'pl-4'} pr-4 py-3 
          border rounded-lg 
          transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
          placeholder:text-gray-400
          disabled:bg-gray-100 disabled:cursor-not-allowed
          ${hasError 
            ? 'border-red-500 bg-red-50 text-red-900 placeholder:text-red-300' 
            : 'border-gray-300 bg-white hover:border-gray-400'
          }
        `}
      />
    </div>
  );
};

export default InputField;
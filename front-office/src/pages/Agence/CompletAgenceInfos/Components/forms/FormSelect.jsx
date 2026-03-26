export function FormSelect({ 
  label, 
  name, 
  value, 
  onChange, 
  options, 
  error, 
  required = false 
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent transition-all ${
          error 
            ? 'border-red-500 bg-red-50 focus:ring-red-500 focus:border-red-500' 
            : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
        }`}
      >
        <option value="">Sélectionner...</option>
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && (
        <p className="text-sm text-red-600 mt-1 flex items-start gap-1">
          <span className="mt-0.5">⚠</span>
          {error}
        </p>
      )}
    </div>
  );
}
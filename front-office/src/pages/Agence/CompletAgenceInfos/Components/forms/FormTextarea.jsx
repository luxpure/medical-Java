export function FormTextarea({ 
  label, 
  name, 
  value, 
  onChange, 
  error, 
  placeholder, 
  rows = 4 
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent resize-none transition-all ${
          error 
            ? 'border-red-500 bg-red-50 focus:ring-red-500 focus:border-red-500' 
            : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
        }`}
      />
      {error && (
        <p className="text-sm text-red-600 mt-1 flex items-start gap-1">
          <span className="mt-0.5">⚠</span>
          {error}
        </p>
      )}
    </div>
  );
}
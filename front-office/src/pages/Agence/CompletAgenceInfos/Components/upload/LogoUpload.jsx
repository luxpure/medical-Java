import { Building2, Upload } from 'lucide-react';

export function LogoUpload({ onFileSelect, preview, error }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">Logo de l'agence</label>
      <div className="flex items-center gap-4">
        <div className={`w-24 h-24 rounded-lg flex items-center justify-center border-2 ${
          error ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-gray-100'
        }`}>
          {preview ? (
            <img 
              src={preview} 
              alt="Logo preview" 
              className="w-full h-full object-cover rounded-lg" 
            />
          ) : (
            <Building2 className={`w-8 h-8 ${error ? 'text-red-400' : 'text-gray-400'}`} />
          )}
        </div>
        <label className={`cursor-pointer px-4 py-2.5 rounded-lg transition flex items-center gap-2 ${
          error 
            ? 'bg-red-50 border-2 border-red-500 text-red-700 hover:bg-red-100' 
            : 'bg-white border-2 border-gray-300 hover:bg-gray-50'
        }`}>
          <Upload className="w-4 h-4" />
          <span className="text-sm font-medium">Télécharger</span>
          <input
            type="file"
            accept="image/*"
            onChange={onFileSelect}
            className="hidden"
          />
        </label>
      </div>
      {error && (
        <p className="text-sm text-red-600 mt-1 flex items-start gap-1">
          <span className="mt-0.5">⚠</span>
          {error}
        </p>
      )}
    </div>
  );
}
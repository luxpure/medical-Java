import React, { memo, useCallback, useTransition } from 'react';
import { Building2, MapPin, Edit3, Save, X, Upload } from 'lucide-react';
import { statusConfig } from '../hooks/useAgencyInfo';

const AgencyHeader = memo(({ 
  agencyData, 
  isEditing, 
  isLoading, 
  onStartEdit, 
  onSave, 
  onCancel 
}) => {
  const [isPending, startTransition] = useTransition();
  const imagePath = agencyData.logo_url;

  const handleSaveClick = useCallback((e) => {
    startTransition(() => {
      onSave(e);
    });
  }, [onSave]);

  const StatusBadge = () => (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig[agencyData.statut_validation]?.color || 'bg-gray-100 text-gray-800'}`}>
      {statusConfig[agencyData.statut_validation]?.label || 'Inconnu'}
    </span>
  );

  const LocationInfo = () => (
    <div className="flex items-center gap-4 text-gray-600">
      <div className="flex items-center gap-1">
        <MapPin size={16} />
        <span>{agencyData.ville}, {agencyData.pays}</span>
      </div>
      <div className="flex items-center gap-1">
        <Building2 size={16} />
        <span>{agencyData.nombre_employes} employés</span>
      </div>
    </div>
  );

  const LogoSection = () => (
    <div className="relative">
      <img
        src={`${import.meta.env.VITE_API_URL}${imagePath}`}
        alt="Logo agence"
        className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg"
        loading="lazy"
        decoding="async"
      />
      {isEditing && (
        <button className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-2 rounded-full shadow-lg hover:bg-blue-700 transition-colors">
          <Upload size={16} />
        </button>
      )}
    </div>
  );

  const EditButtons = () => (
    <div className="flex gap-3">
      <button
        onClick={handleSaveClick}
        disabled={isLoading || isPending}
        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold transition-all disabled:opacity-50 shadow-lg"
      >
        <Save size={18} />
        {isLoading || isPending ? 'Sauvegarde...' : 'Sauvegarder'}
      </button>
      <button
        onClick={onCancel}
        className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg"
      >
        <X size={18} />
        Annuler
      </button>
    </div>
  );

  const ViewButton = () => (
    <button
      onClick={onStartEdit}
      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
    >
      <Edit3 size={18} />
      Modifier les informations
    </button>
  );

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <LogoSection />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {agencyData.nom_commercial}
            </h1>
            <div className="flex items-center gap-4 flex-wrap">
              <StatusBadge />
              <LocationInfo />
            </div>
          </div>
        </div>
        
        <div className="flex gap-3">
          {!isEditing ? <ViewButton /> : <EditButtons />}
        </div>
      </div>
    </div>
  );
});

AgencyHeader.displayName = 'AgencyHeader';

export default AgencyHeader;
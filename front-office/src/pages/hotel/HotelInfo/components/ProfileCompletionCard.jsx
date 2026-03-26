import { memo, useMemo } from 'react';
import { CheckCircle, AlertCircle, Plus, Edit3 } from 'lucide-react';

const FIELD_DESCRIPTIONS = {
  'raison_sociale': 'Nom officiel de votre entreprise',
  'registre_commerce': 'Numéro du registre de commerce',
  'identifiant_fiscal': 'Identifiant fiscal',
  'numero_tva': 'Numéro de TVA intracommunautaire',
  'site_web': 'Site internet officiel',
  'fax': 'Numéro de fax',
  'latitude': 'Coordonnée GPS latitude',
  'longitude': 'Coordonnée GPS longitude',
  'categorie': 'Catégorie de l\'hôtel',
  'nombre_chambres_total': 'Nombre total de chambres',
  'nombre_etages': 'Nombre d\'étages',
  'annee_construction': 'Année de construction',
  'animaux_acceptes': 'Acceptation des animaux',
  'frais_animaux': 'Frais pour animaux',
  'conditions_generales': 'Conditions générales',
  'delai_paiement_hotel': 'Délai de paiement',
  'modalites_paiement': 'Moyens de paiement acceptés'
};

const ProfileCompletionCard = memo(({ onStartCompletion, completionPercentage }) => {
  const { isComplete, missingFields, hasExtraFields, extraCount } = useMemo(() => ({
    isComplete: completionPercentage.completion_percentage === 100,
    missingFields: (completionPercentage.missing_fields || []).slice(0, 3),
    hasExtraFields: (completionPercentage.missing_fields || []).length > 3,
    extraCount: Math.max(0, (completionPercentage.missing_fields || []).length - 3)
  }), [completionPercentage]);

  const getFieldDescription = (field) => FIELD_DESCRIPTIONS[field] || 'Information à compléter';

  if (isComplete) {
    return (
      <div className="bg-gradient-to-r from-green-50 to-emerald-100 border border-green-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-green-800">Profil Complet !</h3>
              <p className="text-sm text-green-600 mt-1">Toutes les informations sont renseignées</p>
            </div>
          </div>
          <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">100%</span>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="bg-gradient-to-r from-orange-50 to-amber-100 border border-orange-200 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group"
      onClick={onStartCompletion}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <AlertCircle className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-orange-800">Complétez votre profil</h3>
            <p className="text-sm text-orange-600 mt-1">
              {completionPercentage.filled_fields}/{completionPercentage.total_fields} informations
            </p>
          </div>
        </div>
        <div className="w-16 h-16 rounded-full border-4 border-orange-200 flex items-center justify-center">
          <span className="text-lg font-bold text-orange-700">{completionPercentage.completion_percentage}%</span>
        </div>
      </div>

      <div className="mb-4">
        <div className="w-full bg-orange-200 rounded-full h-2">
          <div 
            className="bg-orange-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${completionPercentage.completion_percentage}%` }}
          />
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium text-orange-700 flex items-center">
          <Plus className="w-4 h-4 mr-1" />
          Champs manquants ({completionPercentage.missing_fields?.length || 0})
        </p>
        
        {missingFields.map((field, index) => (
          <div key={index} className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-orange-100 hover:border-orange-300 transition-colors">
            <span className="text-lg">📋</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900 capitalize">{field.replace(/_/g, ' ')}</p>
              <p className="text-xs text-gray-500">{getFieldDescription(field)}</p>
            </div>
            <span className="text-xs px-2 py-1 rounded-full bg-orange-100 text-orange-700">À compléter</span>
          </div>
        ))}
        
        {hasExtraFields && (
          <p className="text-xs text-orange-600 text-center">+{extraCount} autres champs à compléter</p>
        )}
      </div>

      <div className="mt-4 flex justify-center">
        <button 
          onClick={onStartCompletion}
          className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-xl font-medium flex items-center space-x-2 transition-all duration-200 group-hover:scale-105 shadow-md"
        >
          <Edit3 className="w-4 h-4" />
          <span>Compléter le profil</span>
        </button>
      </div>

      <div className="mt-3 text-center">
        <span className="inline-block bg-white border border-orange-200 text-orange-600 text-xs px-3 py-1 rounded-full">
          🚀 Profil complet = Plus de réservations
        </span>
      </div>
    </div>
  );
});

ProfileCompletionCard.displayName = 'ProfileCompletionCard';
export default ProfileCompletionCard;
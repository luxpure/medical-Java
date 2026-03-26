import { Building2 } from 'lucide-react';
import { FormInput } from '../forms/FormInput';
import { FormSelect } from '../forms/FormSelect';
import { LogoUpload } from '../upload/LogoUpload';

export function GeneralInfoStep({ 
  formData, 
  errors, 
  onChange, 
  onLogoSelect, 
  logoPreview, 
  typeAgenceOptions 
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b">
        <Building2 className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold text-gray-800">Informations générales</h2>
      </div>

      {/* Bannière d'erreur générale pour l'étape */}
      {(errors.nom_commercial || errors.type_agence || errors.logo) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm font-medium">
            ⚠ Veuillez corriger les erreurs ci-dessous avant de continuer
          </p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <FormInput
          label="Nom commercial"
          name="nom_commercial"
          value={formData.nom_commercial}
          onChange={onChange}
          error={errors.nom_commercial}
          required
          placeholder="Nom de votre agence"
        />
        <FormInput
          label="Raison sociale"
          name="raison_sociale"
          value={formData.raison_sociale}
          onChange={onChange}
          error={errors.raison_sociale}
          placeholder="Raison sociale officielle"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <FormInput
          label="SIRET / Licence"
          name="siret_ou_license"
          value={formData.siret_ou_license}
          onChange={onChange}
          error={errors.siret_ou_license}
          placeholder="Numéro d'identification"
        />
        <FormSelect
          label="Type d'agence"
          name="type_agence"
          value={formData.type_agence}
          onChange={onChange}
          options={typeAgenceOptions}
          error={errors.type_agence}
          required
        />
      </div>

      <FormInput
        label="Nombre d'employés"
        name="nombre_employes"
        type="number"
        value={formData.nombre_employes}
        onChange={onChange}
        error={errors.nombre_employes}
        placeholder="0"
      />

      <LogoUpload
        onFileSelect={onLogoSelect}
        preview={logoPreview}
        error={errors.logo}
      />
    </div>
  );
}
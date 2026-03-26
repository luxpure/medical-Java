import { MapPin } from 'lucide-react';
import { FormInput } from '../forms/FormInput';
import { FormTextarea } from '../forms/FormTextarea';

export function LocationStep({ formData, errors, onChange }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b">
        <MapPin className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold text-gray-800">Localisation</h2>
      </div>

      <FormTextarea
        label="Adresse du siège"
        name="adresse_siege"
        value={formData.adresse_siege}
        onChange={onChange}
        error={errors.adresse_siege}
        placeholder="Adresse complète"
        rows={3}
      />

      <div className="grid md:grid-cols-3 gap-6">
        <FormInput
          label="Ville"
          name="ville"
          value={formData.ville}
          onChange={onChange}
          error={errors.ville}
          required
          placeholder="Casablanca"
        />
        <FormInput
          label="Code postal"
          name="code_postal"
          value={formData.code_postal}
          error={errors.code_postal}
          onChange={onChange}
          placeholder="20000"
        />
        <FormInput
          label="Pays"
          name="pays"
          value={formData.pays}
          error={errors.pays}
          onChange={onChange}
          placeholder="Maroc"
        />
      </div>
    </div>
  );
}
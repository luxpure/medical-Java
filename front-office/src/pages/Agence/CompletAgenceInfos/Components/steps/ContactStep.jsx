import { Phone } from 'lucide-react';
import { FormInput } from '../forms/FormInput';
import { FormTextarea } from '../forms/FormTextarea';

export function ContactStep({ formData, errors, onChange }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b">
        <Phone className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold text-gray-800">Informations de contact</h2>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <FormInput
          label="Téléphone"
          name="telephone"
          type="tel"
          value={formData.telephone}
          onChange={onChange}
          error={errors.telephone}
          required
          placeholder="+212 6 XX XX XX XX"
        />
        <FormInput
          label="Email commercial"
          name="email_commercial"
          type="email"
          value={formData.email_commercial}
          onChange={onChange}
          error={errors.email_commercial}
          placeholder="contact@agence.ma"
        />
      </div>

      <FormInput
        label="Site web"
        name="site_web"
        type="url"
        value={formData.site_web}
        error={errors.site_web}
        onChange={onChange}
        placeholder="https://www.votre-agence.ma"
      />

      <FormTextarea
        label="Description de l'agence"
        name="description"
        value={formData.description}
        error={errors.description}
        onChange={onChange}
        placeholder="Présentez votre agence, vos services, votre expertise..."
        rows={5}
      />
    </div>
  );
}
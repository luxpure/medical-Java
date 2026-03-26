// components/steps/Step1ClientInfos/Step1ClientInfo.jsx

import React, { useState, useCallback, useMemo, memo, useImperativeHandle, forwardRef } from 'react';
import { validateClient } from '../../../../../../utils/helpers/reservationHelpers';
import { SearchClientModal } from './Components/SearchClientModal';
import { Search, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { InputField } from "../../InputField";
import { useDebounce } from './hooks/useDebounce';
import { useFormValidation } from './hooks/useFormValidation';

const NATIONALITY_OPTIONS = [
  { value: 'FR', label: '🇫🇷 Français' },
  { value: 'MA', label: '🇲🇦 Marocain' },
  { value: 'TN', label: '🇹🇳 Tunisien' },
  { value: 'DZ', label: '🇩🇿 Algérien' },
  { value: 'BE', label: '🇧🇪 Belge' },
  { value: 'CH', label: '🇨🇭 Suisse' },
  { value: 'CA', label: '🇨🇦 Canadien' },
  { value: 'OTHER', label: '🌐 Autre' }
];

const DOCUMENT_OPTIONS = [
  { value: 'passport', label: 'Passeport' },
  { value: 'CNI', label: 'Carte d\'Identité' },
  { value: 'driver_license', label: 'Permis de Conduire' },
];

const VALIDATION_CONFIG = {
  prenom: { required: true, minLength: 2 },
  nom: { required: true, minLength: 2 },
  email: { required: true, type: 'email' },
  telephone: { required: true, type: 'phone' },
  date_naissance: { type: 'date' }
};

// ✅ Utiliser forwardRef pour exposer les méthodes au parent
const Step1ClientInfo = forwardRef(({ reservation, updateReservation, errors: externalErrors = {} }, ref) => {
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [localErrors, setLocalErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loadingClient, setLoadingClient] = useState(false);

  const { validateField, validateForm } = useFormValidation(VALIDATION_CONFIG);

  // -----------------------------------
  // VALIDATION DEBOUNCÉE
  // -----------------------------------
  const debouncedValidation = useDebounce((field, value) => {
    const check = validateField(field, value);
    setLocalErrors(prev => ({
      ...prev,
      [field]: check.isValid ? null : check.error
    }));
  }, 350);

  // -----------------------------------
  // Gestion du changement de champ
  // -----------------------------------
  const handleChange = useCallback((field, value) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    updateReservation({
      client: { ...reservation.client, [field]: value }
    });
    debouncedValidation(field, value);
  }, [reservation.client, updateReservation, debouncedValidation]);

  // -----------------------------------
  // Sélection d'un client existant
  // -----------------------------------
  const handleSelectClient = useCallback(client => {
    setLoadingClient(true);
    const check = validateClient(client);
    if (!check.isValid) {
      setLocalErrors(check.errors);
      setLoadingClient(false);
      return;
    }
    updateReservation({ client });
    setLocalErrors({});
    setLoadingClient(false);
    setShowSearchModal(false);
  }, [updateReservation]);

  // -----------------------------------
  // ✅ VALIDATION FINALE EXPOSÉE AU PARENT
  // -----------------------------------
  const handleFinalValidation = useCallback(() => {
    // Marquer tous les champs comme touchés
    const allTouched = {};
    Object.keys(VALIDATION_CONFIG).forEach(field => {
      allTouched[field] = true;
    });
    setTouched(allTouched);

    // Valider le formulaire
    const check = validateForm(reservation.client);

    if (!check.isValid) {
      setLocalErrors(check.errors);
      return { isValid: false, errors: check.errors };
    }

    setLocalErrors({});
    return { isValid: true, errors: {} };
  }, [reservation.client, validateForm]);

  // ✅ Exposer la méthode de validation au parent via ref
  useImperativeHandle(ref, () => ({
    validate: handleFinalValidation
  }));

  // -----------------------------------
  // Fusion d'erreurs
  // -----------------------------------
  const errors = useMemo(
    () => ({ ...localErrors, ...externalErrors }),
    [localErrors, externalErrors]
  );

  const completion = useMemo(() => {
    const required = ['prenom', 'nom', 'email', 'telephone'];
    const filled = required.filter(f => reservation.client[f]?.trim());
    return Math.round((filled.length / required.length) * 100);
  }, [reservation.client]);

  const hasErrors = Object.values(errors).some(e => e);

  // -----------------------------------
  // RENDER
  // -----------------------------------
  return (
    <div className="space-y-6 animate-fadeIn">
      <ClientInfoHeader
        completion={completion}
        hasErrors={hasErrors}
        onSearchClick={() => setShowSearchModal(true)}
      />

      <ClientForm
        client={reservation.client}
        onChange={handleChange}
        errors={errors}
        touched={touched}
        loading={loadingClient}
      />

      <InputField
        label="Demandes Spéciales"
        id="specialRequests"
        type="textarea"
        value={reservation.client.specialRequests}
        onChange={v => handleChange("specialRequests", v)}
        maxLength={500}
        showCounter
      />

      <FormValidationIndicator
        completion={completion}
        hasErrors={hasErrors}
        isValid={!hasErrors && completion === 100}
        onValidate={handleFinalValidation}
      />

      {showSearchModal && (
        <SearchClientModal
          onClose={() => setShowSearchModal(false)}
          onSelectClient={handleSelectClient}
          isLoading={loadingClient}
        />
      )}
    </div>
  );
});

Step1ClientInfo.displayName = 'Step1ClientInfo';

export default Step1ClientInfo;

// ================================================================
// SOUS-COMPOSANTS (inchangés)
// ================================================================
const ClientInfoHeader = memo(({ onSearchClick, completion, hasErrors }) => (
  <div className="flex justify-between items-center pb-4 border-b">
    <div>
      <h2 className="text-xl font-semibold">Informations Client</h2>
      <p className="text-sm text-gray-500 mb-3">Renseignez les détails du client</p>
      <ProgressBar completion={completion} hasErrors={hasErrors} />
    </div>
    <button
      type="button"
      onClick={onSearchClick}
      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100"
    >
      <Search size={18} />
      Rechercher
    </button>
  </div>
));

const ProgressBar = ({ completion, hasErrors }) => (
  <div className="w-56">
    <div className="flex justify-between text-xs mb-1">
      <span>Complétion</span>
      <span>{completion}%</span>
    </div>
    <div className="w-full h-2 bg-gray-200 rounded-full">
      <div
        className={`h-full rounded-full transition-all ${
          hasErrors ? "bg-red-500" : completion === 100 ? "bg-green-500" : "bg-blue-500"
        }`}
        style={{ width: `${completion}%` }}
      />
    </div>
  </div>
);

const ClientForm = memo(({ client, onChange, errors, touched, loading }) => {
  if (loading)
    return (
      <div className="text-center py-12">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
        Chargement…
      </div>
    );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <InputField 
        label="Prénom" 
        id="prenom" 
        value={client.prenom} 
        onChange={v => onChange("prenom", v)} 
        error={errors.prenom} 
        touched={touched.prenom} 
        required 
        data-error={!!errors.prenom}
      />

      <InputField 
        label="Nom" 
        id="nom" 
        value={client.nom} 
        onChange={v => onChange("nom", v)} 
        error={errors.nom} 
        touched={touched.nom} 
        required 
        data-error={!!errors.nom}
      />

      <InputField 
        label="Email" 
        id="email" 
        type="email" 
        value={client.email} 
        onChange={v => onChange("email", v)} 
        error={errors.email} 
        touched={touched.email} 
        required 
        data-error={!!errors.email}
      />

      <InputField 
        label="Téléphone" 
        id="telephone" 
        value={client.telephone} 
        onChange={v => onChange("telephone", v)} 
        error={errors.telephone} 
        touched={touched.telephone} 
        required 
        data-error={!!errors.telephone}
      />

      <InputField 
        label="Nationalité" 
        id="nationalite" 
        type="select" 
        options={NATIONALITY_OPTIONS} 
        value={client.nationalite} 
        onChange={v => onChange("nationalite", v)} 
      />

      <InputField 
        label="Date de naissance" 
        id="date_naissance" 
        type="date" 
        value={client.date_naissance} 
        onChange={v => onChange("date_naissance", v)} 
        error={errors.date_naissance}
        data-error={!!errors.date_naissance}
      />

      <InputField 
        label="Type de document" 
        id="type_document" 
        type="select" 
        options={DOCUMENT_OPTIONS} 
        value={client.type_document} 
        onChange={v => onChange("type_document", v)} 
      />

      <InputField 
        label="N° Document" 
        id="numero_document" 
        value={client.numero_document} 
        onChange={v => onChange("numero_document", v)} 
        error={errors.numero_document}
        data-error={!!errors.numero_document}
      />

      <InputField 
        label="Adresse" 
        id="adresse" 
        value={client.adresse} 
        onChange={v => onChange("adresse", v)} 
        error={errors.adresse}
        data-error={!!errors.adresse}
      />

      <InputField 
        label="Ville" 
        id="ville" 
        value={client.ville} 
        onChange={v => onChange("ville", v)} 
        error={errors.ville}
        data-error={!!errors.ville}
      />
    </div>
  );
});

const FormValidationIndicator = memo(({ isValid, completion, hasErrors, onValidate }) => (
  <div className={`p-4 rounded-lg border ${hasErrors ? "bg-red-50 border-red-200" : isValid ? "bg-green-50 border-green-200" : "bg-blue-50 border-blue-200"}`}>
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-2">
        {hasErrors ? (
          <>
            <AlertCircle className="text-red-500" />
            <span className="text-red-700">Des erreurs sont présentes</span>
          </>
        ) : isValid ? (
          <>
            <CheckCircle className="text-green-500" />
            <span className="text-green-700">Formulaire valide ✓</span>
          </>
        ) : (
          <>
            <Loader2 className="animate-spin text-blue-500" />
            <span className="text-blue-700">{completion}% complet</span>
          </>
        )}
      </div>

      <button 
        onClick={onValidate} 
        className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
      >
        Vérifier
      </button>
    </div>
  </div>
));
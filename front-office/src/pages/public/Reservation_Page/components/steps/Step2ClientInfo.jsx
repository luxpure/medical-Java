// src/pages/ReservationPage/components/steps/Step2ClientInfo.jsx
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, User, Mail, Phone, Globe } from 'lucide-react';
import { validateClientData } from '../../utils/validations';

/**
 * ✅ InputField EN DEHORS du composant principal
 */
const InputField = ({ 
  icon: Icon, 
  label, 
  field, 
  type = 'text', 
  required = true, 
  placeholder,
  value,
  onChange,
  onBlur,
  touched,
  error
}) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Icon className="h-5 w-5 text-gray-400" />
      </div>
      <input
        type={type}
        value={value || ''}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        className={`
          w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all
          ${touched && error ? 'border-red-500 bg-red-50' : 'border-gray-300'}
        `}
      />
    </div>
    {touched && error && (
      <p className="mt-1 text-sm text-red-600">{error}</p>
    )}
  </div>
);

/**
 * Step 2: Informations du client
 */
const Step2ClientInfo = ({ clientData, onUpdate, onNext, onBack, setError }) => {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (field, value) => {
    onUpdate({ [field]: value });
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const validation = validateClientData(clientData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      setError('Veuillez corriger les erreurs dans le formulaire');
      
      const allTouched = {};
      Object.keys(validation.errors).forEach(key => {
        allTouched[key] = true;
      });
      setTouched(allTouched);
      
      return;
    }

    setError(null);
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Vos informations
        </h2>
        <p className="text-gray-600">
          Nous avons besoin de ces informations pour confirmer votre réservation
        </p>
      </div>

      {/* Nom et Prénom */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          icon={User}
          label="Prénom"
          field="prenom"
          placeholder="John"
          value={clientData.prenom}
          onChange={(e) => handleChange('prenom', e.target.value)}
          onBlur={() => handleBlur('prenom')}
          touched={touched.prenom}
          error={errors.prenom}
        />
        <InputField
          icon={User}
          label="Nom"
          field="nom"
          placeholder="Doe"
          value={clientData.nom}
          onChange={(e) => handleChange('nom', e.target.value)}
          onBlur={() => handleBlur('nom')}
          touched={touched.nom}
          error={errors.nom}
        />
      </div>

      {/* Email */}
      <InputField
        icon={Mail}
        label="Email"
        field="email"
        type="email"
        placeholder="john.doe@example.com"
        value={clientData.email}
        onChange={(e) => handleChange('email', e.target.value)}
        onBlur={() => handleBlur('email')}
        touched={touched.email}
        error={errors.email}
      />

      {/* Téléphone */}
      <InputField
        icon={Phone}
        label="Téléphone"
        field="telephone"
        type="tel"
        placeholder="+33 6 12 34 56 78"
        value={clientData.telephone}
        onChange={(e) => handleChange('telephone', e.target.value)}
        onBlur={() => handleBlur('telephone')}
        touched={touched.telephone}
        error={errors.telephone}
      />

      {/* Pays */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Pays <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Globe className="h-5 w-5 text-gray-400" />
          </div>
          <select
            value={clientData.pays || 'MA'}
            onChange={(e) => handleChange('pays', e.target.value)}
            onBlur={() => handleBlur('pays')}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="MA">Maroc</option>
            <option value="FR">France</option>
            <option value="ES">Espagne</option>
            <option value="IT">Italie</option>
            <option value="DE">Allemagne</option>
            <option value="GB">Royaume-Uni</option>
            <option value="US">États-Unis</option>
            <option value="OTHER">Autre</option>
          </select>
        </div>
      </div>

      {/* Document (optionnel) */}
      <div className="bg-blue-50 rounded-xl p-4">
        <h3 className="font-medium text-gray-900 mb-3">Document d'identité (optionnel)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de document
            </label>
            <select
              value={clientData.type_document || 'passport'}
              onChange={(e) => handleChange('type_document', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
            >
              <option value="passport">Passeport</option>
              <option value="CNI">Carte d'identité</option>
              <option value="carte_sejour">Carte de séjour</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Numéro
            </label>
            <input
              type="text"
              value={clientData.document_number || ''}
              onChange={(e) => handleChange('document_number', e.target.value)}
              placeholder="AB123456"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Demandes spéciales */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Demandes spéciales (optionnel)
        </label>
        <textarea
          value={clientData.notes || ''}
          onChange={(e) => handleChange('notes', e.target.value)}
          placeholder="Chambre non-fumeur, étage élevé..."
          rows={3}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Boutons */}
      <div className="flex gap-4">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-xl font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center"
        >
          <ChevronLeft className="h-5 w-5 mr-2" />
          <span>Retour</span>
        </button>
        <button
          type="submit"
          className="flex-1 bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl flex items-center justify-center group"
        >
          <span>Continuer</span>
          <ChevronRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </form>
  );
};

export default Step2ClientInfo;
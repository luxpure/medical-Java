import React, { memo, useState, useMemo, useEffect, useCallback } from 'react';
import { X, ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { MODAL_STEPS_CONFIG } from '../../../../utils/constants/modalStepsConfig';
import FieldRenderer from './FieldRenderer';

const ProfileCompletionModal = memo(({ 
  isOpen, 
  onClose, 
  hotelData, 
  handleSaveFromModal 
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [localData, setLocalData] = useState({});

  useEffect(() => {
    if (isOpen && hotelData) {
      setLocalData(hotelData);
      setCurrentStep(0);
    }
  }, [isOpen, hotelData]);

  const steps = useMemo(() => MODAL_STEPS_CONFIG, []);
  const currentStepData = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;

  const completionStats = useMemo(() => {
    const completedSteps = steps.filter(step => step.validate(localData)).length;
    return {
      percentage: Math.round((completedSteps / steps.length) * 100),
      completed: completedSteps,
      total: steps.length
    };
  }, [localData, steps]);

  const handleFieldChange = useCallback((key, value) => {
    let processedValue = value;
    
    if (typeof value === 'string' && value.trim() === '') {
      processedValue = null;
    } else if (key.includes('nombre') || key.includes('annee') || key === 'delai_paiement_hotel') {
      processedValue = value ? Number(value) : null;
    } else if (key === 'animaux_acceptes') {
      processedValue = Boolean(value);
    }
    
    setLocalData(prev => ({ ...prev, [key]: processedValue }));
  }, []);

  const handleNext = useCallback(() => {
    const requiredFields = currentStepData.fields.filter(field => field.required);
    const missingFields = requiredFields.filter(field => 
      !localData?.[field.key] || String(localData[field.key]).trim() === ''
    );

    if (missingFields.length > 0) {
      toast.error(`Champs obligatoires manquants: ${missingFields.map(f => f.label).join(', ')}`);
      return;
    }

    setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
  }, [currentStepData, localData, steps.length]);

  const handlePrevious = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  }, []);

  const handleFinalSave = useCallback(() => {
    const allModalData = steps.reduce((acc, step) => {
      step.fields.forEach(field => {
        const value = localData?.[field.key];
        if (value !== undefined && value !== null && value !== '') {
          acc[field.key] = value;
        }
      });
      return acc;
    }, {});

    if (handleSaveFromModal) {
      handleSaveFromModal(allModalData);
      toast.success('✅ Profil complété avec succès!');
    }
    onClose();
  }, [localData, steps, handleSaveFromModal, onClose]);

  const renderContextualHelp = useCallback(() => {
    const helpConfig = {
      localisation: (
        <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-200">
          <p className="text-sm text-blue-700">
            <strong>💡 Comment obtenir vos coordonnées GPS :</strong><br/>
            Allez sur <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer" className="underline font-medium">Google Maps</a>, 
            cherchez votre hôtel, faites un clic droit sur l'emplacement et copiez les coordonnées.
          </p>
        </div>
      ),
      conditions: (
        <div className="mt-4 p-4 bg-purple-50 rounded-xl border border-purple-200">
          <p className="text-sm text-purple-700">
            <strong>💡 Utilisation intelligente :</strong><br/>
            • Ces informations <strong>complètent</strong> les champs structurés<br/>
            • Idéal pour les règles <strong>spécifiques à votre établissement</strong><br/>
            • Les clients verront ces informations <strong>en plus</strong> des règles de base
          </p>
        </div>
      ),
      paiement: (
        <div className="mt-4 p-4 bg-indigo-50 rounded-xl border border-indigo-200">
          <p className="text-sm text-indigo-700">
            <strong>💡 Configuration des paiements :</strong><br/>
            • Sélectionnez tous les moyens de paiement que vous acceptez<br/>
            • Le délai de paiement correspond au nombre de jours après la fin du mois
          </p>
        </div>
      )
    };

    return helpConfig[currentStepData.id];
  }, [currentStepData.id]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl">
        
        {/* En-tête */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-3 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Complétez votre profil</h2>
              <p className="text-blue-100 mt-1">
                Étape {currentStep + 1} sur {steps.length} • {completionStats.percentage}% complet
              </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="mt-4">
            <div className="w-full bg-blue-500 bg-opacity-30 rounded-full h-2">
              <div 
                className="bg-white h-2 rounded-full transition-all duration-500"
                style={{ width: `${completionStats.percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Indicateurs d'étapes */}
        <div className="bg-gray-50 px-6 py-3 border-b">
          <div className="flex justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                  index <= currentStep 
                    ? step.validate(localData) ? 'bg-green-500 text-white shadow-lg' : 'bg-blue-500 text-white'
                    : 'bg-gray-300 text-gray-600'
                }`}>
                  {step.validate(localData) ? <CheckCircle className="w-4 h-4" /> : index + 1}
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-12 h-1 mx-2 transition-all ${
                    index < currentStep ? 'bg-green-500' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contenu de l'étape */}
        <div className="p-6 max-h-[50vh] overflow-y-auto">
          <div className="text-center mb-3">
            <span className="text-4xl mb-2 block">{currentStepData.icon}</span>
            <h3 className="text-xl font-semibold text-gray-900">{currentStepData.title}</h3>
            <p className="text-gray-600 mt-1">{currentStepData.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentStepData.fields.map((field) => (
              <div key={field.key} className={field.type === 'checkbox' || field.type === 'textarea' || field.type === 'payment-methods' ? 'md:col-span-2' : ''}>
                <FieldRenderer
                  field={field}
                  value={localData?.[field.key]}
                  onChange={handleFieldChange}
                  disabled={false}
                  data={localData}
                />
                {field.key === 'latitude' && localData?.latitude && localData?.longitude && (
                  <a 
                    href={`https://maps.google.com/?q=${localData.latitude},${localData.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:text-blue-800 mt-1 inline-block"
                  >
                    📍 Vérifier sur Google Maps
                  </a>
                )}
              </div>
            ))}
          </div>

          {renderContextualHelp()}
        </div>

        {/* Pied de page */}
        <div className="border-t bg-gray-50 px-6 py-2">
          <div className="flex justify-between items-center">
            <div>
              {!isFirstStep && (
                <button onClick={handlePrevious} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors flex items-center">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Précédent
                </button>
              )}
            </div>

            <div className="flex space-x-3">
              {!isLastStep ? (
                <button onClick={handleNext} disabled={!currentStepData.validate(localData)} className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed shadow-lg">
                  Suivant
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              ) : (
                <button onClick={handleFinalSave} className="px-6 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors flex items-center shadow-lg">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Terminer et fermer
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

ProfileCompletionModal.displayName = 'ProfileCompletionModal';
export default ProfileCompletionModal;
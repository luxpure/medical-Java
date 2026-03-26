import { useCompleteAgenceInfo } from './hooks/useCompleteAgenceInfo';
import { Stepper } from './Components/ui/Stepper';
import { NavigationButtons } from './Components/ui/NavigationButtons';
import { SuccessScreen } from './Components/ui/SuccessScreen';
import { GeneralInfoStep } from './Components/steps/GeneralInfoStep';
import { LocationStep } from './Components/steps/LocationStep';
import { ContactStep } from './Components/steps/ContactStep';
import { DocumentsStep } from './Components/steps/DocumentsStep';
import { ConfirmationStep } from './Components/steps/ConfirmationStep';

const STEP_COMPONENTS = {
  0: GeneralInfoStep,
  1: LocationStep,
  2: ContactStep,
  3: DocumentsStep,
  4: ConfirmationStep
};

export default function CompleteAgenceInfo() {
  const {
    currentStep,
    loading,
    success,
    formData,
    logoPreview,
    documents,
    errors,
    typeAgenceOptions,
    documentTypeOptions,
    steps,
    handleChange,
    handleLogoSelect,
    addDocument,
    removeDocument,
    handleNext,
    handlePrevious,
    handleSubmit,
    getFieldError
  } = useCompleteAgenceInfo();

  if (success) {
    return <SuccessScreen />;
  }

  const CurrentStepComponent = STEP_COMPONENTS[currentStep];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Inscription de votre agence</h1>
          <p className="text-gray-600">Complétez les informations en suivant les étapes</p>
        </div>

        <Stepper steps={steps} currentStep={currentStep} />

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <CurrentStepComponent
            formData={formData}
            errors={errors}
            onChange={handleChange}
            onLogoSelect={handleLogoSelect}
            logoPreview={logoPreview}
            documents={documents}
            onAddDocument={addDocument}
            onRemoveDocument={removeDocument}
            typeAgenceOptions={typeAgenceOptions}
            documentTypeOptions={documentTypeOptions}
            getFieldError={getFieldError}
          />

          {/* Afficher les erreurs générales de soumission */}
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
              <p className="text-red-600 text-sm">{errors.submit}</p>
            </div>
          )}

          <NavigationButtons
            currentStep={currentStep}
            steps={steps}
            loading={loading}
            onPrevious={handlePrevious}
            onNext={handleNext}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}
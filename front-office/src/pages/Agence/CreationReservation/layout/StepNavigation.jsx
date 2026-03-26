// layout/StepNavigation.jsx

import { ArrowLeft, ArrowRight, Save, Loader2 } from "lucide-react";

export default function StepNavigation({
  currentStep,
  totalSteps,
  onNext,
  onPrevious,
  saveDraft,
  isValidating = false, // ✅ NOUVEAU PROP
}) {
  if (currentStep === 5) {
    return null;
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
      {/* À gauche : précédent + Sauvegarder */}
      <div className="flex items-center gap-3">
        {currentStep > 1 && (
          <button
            onClick={onPrevious}
            disabled={isValidating} // ✅ AJOUTÉ
            className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" />
            Précédent
          </button>
        )}

        <button
          onClick={saveDraft}
          disabled={isValidating} // ✅ AJOUTÉ
          className="flex items-center gap-2 px-4 py-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="w-4 h-4" />
          Sauvegarder
        </button>
      </div>

      {/* À droite : navigation principale */}
      <div>
        {currentStep < totalSteps ? (
          <button
            onClick={onNext}
            disabled={isValidating} // ✅ AJOUTÉ
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-lg shadow-md hover:from-blue-700 hover:to-indigo-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isValidating ? ( // ✅ AJOUTÉ
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Validation...
              </>
            ) : (
              <>
                Suivant
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        ) : (
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Nouvelle réservation
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
import { ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';

export function NavigationButtons({ 
  currentStep, 
  steps, 
  loading, 
  onPrevious, 
  onNext, 
  onSubmit 
}) {
  return (
    <div className="flex gap-4 justify-between mt-8 pt-6 border-t">
      <button
        type="button"
        onClick={onPrevious}
        disabled={currentStep === 0}
        className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
      >
        <ChevronLeft className="w-5 h-5" />
        Précédent
      </button>

      {currentStep < steps.length - 1 ? (
        <button
          type="button"
          onClick={onNext}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 font-medium"
        >
          Suivant
          <ChevronRight className="w-5 h-5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onSubmit}
          disabled={loading}
          className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Envoi en cours...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5" />
              <span>Terminer l'inscription</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
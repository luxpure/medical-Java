// src/pages/ReservationPage/components/WizardProgress.jsx
import React from 'react';
import { Check } from 'lucide-react';

const steps = [
  { number: 1, label: 'Résumé' },
  { number: 2, label: 'Informations' },
  { number: 3, label: 'Paiement' },
  { number: 4, label: 'Confirmation' }
];

/**
 * Barre de progression du wizard
 */
const WizardProgress = ({ currentStep, onStepClick }) => {
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <React.Fragment key={step.number}>
              {/* Step Circle */}
              <div className="flex flex-col items-center">
                <button
                  onClick={() => step.number <= currentStep && onStepClick(step.number)}
                  disabled={step.number > currentStep}
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-200
                    ${step.number < currentStep 
                      ? 'bg-green-500 text-white cursor-pointer hover:bg-green-600' 
                      : step.number === currentStep
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }
                  `}
                >
                  {step.number < currentStep ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    step.number
                  )}
                </button>
                <span className={`
                  mt-2 text-xs font-medium hidden sm:block
                  ${step.number <= currentStep ? 'text-gray-900' : 'text-gray-500'}
                `}>
                  {step.label}
                </span>
              </div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className={`
                  flex-1 h-1 mx-2
                  ${step.number < currentStep ? 'bg-green-500' : 'bg-gray-200'}
                `} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WizardProgress;

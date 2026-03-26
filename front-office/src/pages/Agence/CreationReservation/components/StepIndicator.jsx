import React, { useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';

const StepIndicator = ({ steps, currentStep, onStepClick }) => {
  const progressPercentage = useMemo(() => 
    ((currentStep - 1) / (steps.length - 1)) * 100, 
    [currentStep, steps.length]
  );

  const handleStepClick = useCallback((stepNumber) => {
    if (stepNumber < currentStep) {
      onStepClick(stepNumber);
    }
  }, [currentStep, onStepClick]);

  const StepIcon = React.memo(({ isCompleted, stepNumber }) => {
    if (isCompleted) {
      return (
        <svg 
          className="w-5 h-5" 
          viewBox="0 0 24 24" 
          fill="currentColor"
        >
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
        </svg>
      );
    }
    return <span className="text-sm font-semibold">{stepNumber}</span>;
  });

  StepIcon.displayName = 'StepIcon';

  return (
    <nav 
      className="relative px-8 py-6 bg-white border-b border-gray-200"
      aria-label="Progression de la réservation"
    >
      {/* Barre de progression */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 overflow-hidden">
        <div 
          className="h-full bg-blue-600 transition-all duration-300 ease-in-out"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      <ol className="flex justify-between relative z-10 m-0 p-0 list-none">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const isClickable = stepNumber < currentStep;
          const isLastStep = stepNumber === steps.length;

          const stepState = isCompleted ? 'completed' : isCurrent ? 'current' : 'upcoming';

          return (
            <li 
              key={step.id}
              className="flex-1 flex flex-col items-center relative"
            >
              {/* Connecteur entre les étapes */}
              {!isLastStep && (
                <div 
                  className={`
                    absolute top-5 left-[60%] -right-[40%] h-0.5 z-0
                    ${isCompleted ? 'bg-green-500' : 'bg-gray-200'}
                  `}
                  aria-hidden="true"
                />
              )}

              {/* Bouton d'étape */}
              <button
                type="button"
                onClick={() => handleStepClick(stepNumber)}
                disabled={!isClickable}
                aria-label={`Étape ${stepNumber}: ${step.title} ${isCurrent ? 'actuelle' : ''} ${isCompleted ? 'complétée' : ''}`}
                aria-current={isCurrent ? 'step' : false}
                className={`
                  flex flex-col items-center gap-2 p-2 bg-transparent border-none
                  transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg
                  ${isClickable ? 'cursor-pointer hover:transform hover:-translate-y-0.5' : 'cursor-default'}
                `}
              >
                {/* Icône de l'étape */}
                <div className={`
                  w-10 h-10 rounded-full border-2 flex items-center justify-center
                  transition-all duration-300 relative z-10 bg-white
                  ${isCurrent ? `
                    border-blue-600 bg-blue-600 text-white
                    shadow-[0_0_0_4px_rgba(37,99,235,0.1)]
                  ` : ''}
                  ${isCompleted ? `
                    border-green-500 bg-green-500 text-white
                  ` : ''}
                  ${!isCurrent && !isCompleted ? `
                    border-gray-300
                  ` : ''}
                  ${isClickable ? 'hover:border-blue-400 hover:bg-blue-50' : ''}
                `}>
                  <StepIcon isCompleted={isCompleted} stepNumber={stepNumber} />
                </div>

                {/* Contenu de l'étape */}
                <div className="flex flex-col gap-1">
                  <span className={`
                    text-sm font-medium whitespace-nowrap transition-colors
                    ${isCurrent ? 'text-blue-700 font-semibold' : ''}
                    ${isCompleted ? 'text-gray-600' : ''}
                    ${!isCurrent && !isCompleted ? 'text-gray-500' : ''}
                  `}>
                    {step.title}
                  </span>
                  
                  {isCurrent && (
                    <span className="text-xs text-blue-500 font-medium animate-pulse">
                      En cours
                    </span>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

StepIndicator.propTypes = {
  steps: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
    })
  ).isRequired,
  currentStep: PropTypes.number.isRequired,
  onStepClick: PropTypes.func.isRequired,
};

export default React.memo(StepIndicator);
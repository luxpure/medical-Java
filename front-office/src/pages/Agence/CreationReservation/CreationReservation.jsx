// CreationReservation.jsx

import React, { useState, memo, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { useReservationForm } from "./hooks/useReservationForm";
import { useReservationNavigation } from "./hooks/useReservationNavigation";

import StepIndicator from "./components/StepIndicator";
import ReservationHeader from "./layout/ReservationHeader";
import ReservationSidebar from "./layout/ReservationSidebar";
import StepNavigation from "./layout/StepNavigation";

import Step1ClientInfo from "./components/steps/Step1ClientInfos/Step1ClientInfo";
import Step2ServicesExtras from "./components/steps/Step2ServicesExtras/Step2ServicesExtras";
import Step3Tarification from "./components/steps/Step3Tarification/Step3Tarification";
import Step4Paiement from "./components/steps/Step4Paiement/Step4Paiement";
import Step5Confirmation from "./components/steps/Step5Confirmation";

const STEPS = [
  { id: 1, title: "Client", component: Step1ClientInfo },
  { id: 2, title: "Services", component: Step2ServicesExtras },
  { id: 3, title: "Tarification", component: Step3Tarification },
  { id: 4, title: "Paiement", component: Step4Paiement },
  { id: 5, title: "Confirmation", component: Step5Confirmation },
];

const CreationReservation = memo(() => {
  const location = useLocation();
  const navigate = useNavigate();

  const { bookingData } = location.state || {};

  const [currentStep, setCurrentStep] = useState(1);
  const [validationErrors, setValidationErrors] = useState({});

  // ✅ Créer des refs pour chaque step
  const step1Ref = useRef(null);
  const step2Ref = useRef(null);
  const step3Ref = useRef(null);

  const {
    reservation,
    updateReservation,
    resetReservation,
    isLoading,
    error,
    saveDraft,
  } = useReservationForm(
    bookingData?.hotel?.id ?? null,
    bookingData?.room?.id ?? null,
    bookingData ?? null
  );

  const {
    handleNext,
    handlePrevious,
    handleCancel,
    showSuccess,
    isValidating,
  } = useReservationNavigation({
    currentStep,
    setCurrentStep,
    saveDraft,
    reservation,
    resetReservation,
    navigate,
    setValidationErrors,
    validationErrors,
    stepRefs: { // ✅ Passer les refs
      step1: step1Ref,
      step2: step2Ref,
      step3: step3Ref,
    },
  });

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loader"></div>
      </div>
    );

  if (error)
    return (
      <div className="p-10 text-center">
        <h2 className="text-red-500 text-xl">Erreur : {error}</h2>
      </div>
    );

  const CurrentStep = STEPS[currentStep - 1].component;

  // ✅ Mapper les refs aux steps
  const getStepRef = (stepNumber) => {
    switch (stepNumber) {
      case 1: return step1Ref;
      case 2: return step2Ref;
      case 3: return step3Ref;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {showSuccess && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-full shadow-lg z-50">
          Réservation confirmée !
        </div>
      )}

      <div className="max-w-7xl mx-auto p-4 space-y-8">
        <ReservationHeader
          currentStep={currentStep}
          totalSteps={STEPS.length}
          reservation={reservation}
          onCancel={handleCancel}
        />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <ReservationSidebar bookingData={bookingData} currentStep={currentStep} />

          <div className="lg:col-span-3 space-y-6">
            <StepIndicator
              steps={STEPS}
              currentStep={currentStep}
              onStepClick={(step) => step < currentStep && setCurrentStep(step)}
            />

            <div className="bg-white rounded-xl p-6 shadow-sm">
              <CurrentStep
                ref={getStepRef(currentStep)} // ✅ Passer la ref
                reservation={reservation}
                bookingData={bookingData}
                updateReservation={updateReservation}
                errors={validationErrors}
              />
            </div>

            <StepNavigation
              currentStep={currentStep}
              totalSteps={STEPS.length}
              onNext={handleNext}
              onPrevious={handlePrevious}
              saveDraft={() => saveDraft(reservation)}
              isValidating={isValidating}
            />
          </div>
        </div>

        <div className="py-4 text-sm text-gray-500 flex justify-between">
          <span>
            Statut :{" "}
            <strong>
              {reservation.metadata.status === "draft" ? "Brouillon" : "Confirmé"}
            </strong>
          </span>
          <span>Système de réservation </span>
        </div>
      </div>
    </div>
  );
});

export default CreationReservation;
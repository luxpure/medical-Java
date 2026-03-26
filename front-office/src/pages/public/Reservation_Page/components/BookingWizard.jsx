// src/pages/ReservationPage/components/BookingWizard.jsx
import React from 'react';
import { X } from 'lucide-react';
import { useBookingWizard } from '../hooks/useBookingWizard';
import WizardProgress from './WizardProgress';
import Step1Summary from './steps/Step1Summary';
import Step2ClientInfo from './steps/Step2ClientInfo';
import Step3Payment from './steps/Step3Payment';
import Step4Confirmation from './steps/Step4Confirmation';
import PriceSummary from './PriceSummary';

/**
 * Wizard principal de réservation
 */
const BookingWizard = ({ searchParams, selectedRoom, hotel, onClose }) => {
  const {
    currentStep,
    clientData,
    selectedServices,
    paymentData,
    isSubmitting,
    error,
    goToNextStep,
    goToPreviousStep,
    goToStep,
    updateClientData,
    updateSelectedServices,
    createReservation,
    setError
  } = useBookingWizard(selectedRoom, searchParams);
  

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {hotel.nom}
              </h1>
              <p className="text-sm text-gray-600">
                {hotel.ville}, {hotel.pays}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Fermer"
            >
              <X className="h-6 w-6 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <WizardProgress 
        currentStep={currentStep}
        onStepClick={goToStep}
      />

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - 2/3 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
              {/* Affichage des erreurs */}
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}

              {/* Step 1: Résumé */}
              {currentStep === 1 && (
                <Step1Summary
                  selectedRoom={selectedRoom}
                  searchParams={searchParams}
                  hotel={hotel}
                  onNext={goToNextStep}
                />
              )}

              {/* Step 2: Informations Client */}
              {currentStep === 2 && (
                <Step2ClientInfo
                  clientData={clientData}
                  onUpdate={updateClientData}
                  onNext={goToNextStep}
                  onBack={goToPreviousStep}
                  setError={setError}
                />
              )}

              {/* Step 3: Paiement */}
              {currentStep === 3 && (
                <Step3Payment
                  clientData={clientData}
                  selectedRoom={selectedRoom}          // ✅ REQUIS
                  searchParams={searchParams}          // ✅ REQUIS
                  selectedServices={selectedServices} 
                  onPaymentSuccess={createReservation}
                  onBack={goToPreviousStep}
                  isSubmitting={isSubmitting}
                  setError={setError}
                />
              )}

              {/* Step 5: Confirmation */}
              {currentStep === 4 && paymentData && (
                <Step4Confirmation
                  paymentData={paymentData}
                  clientData={clientData}
                  selectedRoom={selectedRoom}
                  hotel={hotel}
                  searchParams={searchParams}
                />
              )}
            </div>
          </div>

          {/* Sidebar - 1/3 */}
          <div className="lg:col-span-1">
            <div className="sticky top-28">
              <PriceSummary
                selectedRoom={selectedRoom}
                searchParams={searchParams}
                selectedServices={selectedServices}
                hotel={hotel}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingWizard;

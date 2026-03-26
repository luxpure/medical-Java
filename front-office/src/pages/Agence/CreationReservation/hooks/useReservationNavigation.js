import { useState, useEffect } from "react";

export const useReservationNavigation = ({
  currentStep,
  setCurrentStep,
  saveDraft,
  reservation,
  resetReservation,
  navigate,
  setValidationErrors,
  validationErrors,
  stepRefs, // ✅ NOUVEAU : Recevoir les refs
}) => {
  const [showSuccess, setShowSuccess] = useState(false);
  const [isValidating, setIsValidating] = useState(false);

  useEffect(() => {
    if (
      reservation.metadata.status === 'confirmed' && 
      reservation.metadata.reservationId && 
      currentStep === 4
    ) {
      setTimeout(() => {
        setCurrentStep(5);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 1500);
    }
  }, [reservation.metadata.status, reservation.metadata.reservationId, currentStep, setCurrentStep]);

  /**
   * ✅ VALIDATION PAR STEP AVEC HOOKS
   */
  const validateStep = (step) => {
    // ✅ Step 1 : Utiliser le hook de validation du composant
    if (step === 1 && stepRefs.step1?.current) {
      const result = stepRefs.step1.current.validate();
      
      if (!result.isValid) {
        setValidationErrors(result.errors);
        return false;
      }
      
      // Vérifier aussi les dates
      if (!reservation.stay.checkIn) {
        setValidationErrors({ checkIn: "Date d'arrivée requise" });
        return false;
      }
      
      if (!reservation.stay.checkOut) {
        setValidationErrors({ checkOut: "Date de départ requise" });
        return false;
      }
      
      const checkIn = new Date(reservation.stay.checkIn);
      const checkOut = new Date(reservation.stay.checkOut);
      
      if (checkOut <= checkIn) {
        setValidationErrors({ checkOut: "La date de départ doit être après la date d'arrivée" });
        return false;
      }
      
      return true;
    }

    // ✅ Step 2 : Services (optionnel)
    if (step === 2) {
      return true;
    }

    // ✅ Step 3 : Tarification
    if (step === 3) {
      const errors = {};
      
      if (!reservation.pricing?.total || reservation.pricing.total <= 0) {
        errors.pricing = "Tarification invalide - montant requis";
      }
      
      if (reservation.pricing?.total && reservation.pricing.total < 0) {
        errors.pricing = "Le montant ne peut pas être négatif";
      }
      
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        return false;
      }
      
      return true;
    }

    // Step 4 et 5 : pas de validation
    return true;
  };

  /**
   * ✅ GÉRER LE PASSAGE À L'ÉTAPE SUIVANTE
   */
  const handleNext = () => {
    setIsValidating(true);

    if (currentStep !== 4 && currentStep !== 5) {
      const isValid = validateStep(currentStep);
      
      if (!isValid) {
        setIsValidating(false);
        
        // Afficher une alerte avec les erreurs
        const errorMessages = Object.entries(validationErrors)
          .map(([field, error]) => `• ${error}`)
          .join('\n');
        
        alert(`⚠️ Veuillez corriger les erreurs suivantes :\n\n${errorMessages}`);
        
        // Scroll vers le premier champ en erreur
        setTimeout(() => {
          const firstError = document.querySelector('[data-error="true"]');
          if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            firstError.focus();
          }
        }, 100);
        
        return;
      }
    }

    // Sauvegarder le brouillon
    if (currentStep < 4) {
      saveDraft();
    }

    // Passer à l'étape suivante
    if (currentStep < 5) {
      setValidationErrors({}); // Réinitialiser les erreurs
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    setIsValidating(false);
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      saveDraft();
      setValidationErrors({}); // Réinitialiser les erreurs
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleCancel = () => {
    if (window.confirm("⚠️ Voulez-vous vraiment annuler cette réservation ?\n\nToutes les données non sauvegardées seront perdues.")) {
      resetReservation();
      navigate("/agence/hotel-search");
    }
  };

  return {
    handleNext,
    handlePrevious,
    handleCancel,
    showSuccess,
    validateStep,
    isValidating,
  };
};
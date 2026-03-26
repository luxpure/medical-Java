// src/pages/ReservationPage/hooks/useBookingWizard.js
import { useState } from 'react';
import { BookingEngineAPI } from '../../../../api/public/BookingEngine.api';
import { calculateTotals } from '../utils/priceCalculations';

/**
 * Hook pour gérer l'état du wizard de réservation
 * ✅ Supporte maintenant le paiement en ligne ET à l'hôtel
 */
export const useBookingWizard = (selectedRoom, searchParams) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [clientData, setClientData] = useState({
    email: '',
    prenom: '',
    nom: '',
    telephone: '',
    pays: 'MA',
    date_naissance: null,
    type_document: 'CNI',
    document_number: '',
    notes: ''
  });
  const [selectedServices, setSelectedServices] = useState([]);
  const [paymentData, setPaymentData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Calculer les montants (utilise les données backend du selectedRoom)
  const totals = calculateTotals(
    selectedRoom,
    searchParams,
    selectedServices
  );

  const goToNextStep = () => {
    if (currentStep < 5) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToStep = (step) => {
    if (step >= 1 && step <= currentStep) {
      setCurrentStep(step);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const updateClientData = (data) => {
    setClientData(prev => ({ ...prev, ...data }));
  };

  const updateSelectedServices = (services) => {
    setSelectedServices(services);
  };

  /**
   * ✅ Créer la réservation - Gère PAIEMENT EN LIGNE et À L'HÔTEL
   */
  const createReservation = async (paymentInfo) => {
    try {
      setIsSubmitting(true);
      setError(null);

      // Utiliser les données déjà calculées par le backend
      const decomposition = selectedRoom.decomposition || {};
      const taxes = selectedRoom.taxes || {};
      // 🆕 Déterminer le statut de paiement selon le mode
      const isPayAtHotel = paymentInfo.payment_method === 'pay_at_hotel';
      const paymentStatus = isPayAtHotel ? 'en_attente' : (paymentInfo.status || 'succeeded');

      // Préparer les données de réservation
      const reservationData = {
        chambre_id: selectedRoom.chambre_id,
        
        dates: {
          check_in: searchParams.check_in,
          check_out: searchParams.check_out
        },
        
        guests: {
          adults: parseInt(searchParams.adults) || 1,
          children: parseInt(searchParams.children) || 0
        },
        
        client: {
          email: clientData.email,
          prenom: clientData.prenom,
          nom: clientData.nom,
          telephone: clientData.telephone,
          pays: clientData.pays,
          date_naissance: clientData.date_naissance,
          type_document: clientData.type_document,
          document_number: clientData.document_number
        },
        
        // ✅ Paiement adapté selon le mode
        payment: {
          payment_intent_id: paymentInfo.payment_intent_id || null,
          amount: totals.totalTTC,
          currency: 'MAD',
          status: paymentStatus, // 🆕 'pending' si paiement à l'hôtel, 'succeeded' si en ligne
          payment_method: paymentInfo.payment_method, // 🆕 'stripe' ou 'pay_at_hotel'
          charge_id: paymentInfo.charge_id || null,
          receipt_url: paymentInfo.receipt_url || null,
          
          // 🆕 Informations supplémentaires selon le mode
          ...(isPayAtHotel ? {
            payment_note: 'Paiement à effectuer à l\'arrivée à l\'hôtel',
            pay_at_hotel: true
          } : {
            transaction_id: paymentInfo.transaction_id
          })
        },
        
        // Envoyer les montants calculés par le backend
        pricing: {
          montant_ht: decomposition.prix_base || selectedRoom.prix_base_ht || 0,
          montant_tva: decomposition.tva || taxes.tva?.montant || 0,
          taux_tva: (taxes.tva?.taux || 10) / 100,
          montant_taxe_sejour: decomposition.taxe_sejour || taxes.sejour?.montant || 0,
          montant_ttc: totals.totalTTC,
          nombre_nuits: selectedRoom.nights || totals.nights,
        },
        
        // Services
        services: selectedServices.map(service => ({
          service_id: service.service_id,
          quantity: service.quantity,
          unit_price: service.price,
          total_price: service.price * service.quantity
        })),
        
        notes: clientData.notes || null,
        
        // 🆕 Métadonnées pour identifier le mode de paiement
        metadata: {
          payment_mode: isPayAtHotel ? 'hotel' : 'online',
          booking_source: 'booking_engine',
          ...paymentInfo.metadata
        }
      };

      // Appel API
      const response = await BookingEngineAPI.createReservation(reservationData);

      if (!response.success) {
        throw new Error(response.message || 'Erreur lors de la création de la réservation');
      }

      // Enrichir les données de paiement avec les infos de la réservation
      const enrichedPaymentData = {
        ...paymentInfo,
        ...response,
        reservation_id: response.reservation_id || response.data?.reservation_id,
        confirmation_number: response.confirmation_number || response.data?.confirmation_number,
        payment_mode: isPayAtHotel ? 'hotel' : 'online'
      };

      // Sauvegarder les données de paiement
      setPaymentData(enrichedPaymentData);

      // Passer à l'étape de confirmation
      setCurrentStep(4);

      return response;

    } catch (err) {
      console.error('❌ Erreur création réservation:', err);
      setError(err.message || 'Une erreur est survenue');
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    currentStep,
    clientData,
    selectedServices,
    paymentData,
    totals,
    isSubmitting,
    error,
    goToNextStep,
    goToPreviousStep,
    goToStep,
    updateClientData,
    updateSelectedServices,
    createReservation,
    setError
  };
};
// src/pages/ReservationPage/components/steps/Step3Payment.jsx

import React, { useState, useEffect } from 'react';
import { ChevronLeft, CreditCard, Lock, Hotel, AlertCircle } from 'lucide-react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { formatPrice } from '../../utils/priceCalculations';
import { BookingPaymentAPI } from '../../../../../api/public/bookingPayment.api';

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '16px',
      color: '#424770',
      '::placeholder': {
        color: '#aab7c4',
      },
    },
    invalid: {
      color: '#9e2146',
    },
  },
};

/**
 * Step 3: Choix du mode de paiement + Paiement Stripe
 */
const Step3Payment = ({ 
  clientData, 
  selectedRoom,
  searchParams,
  selectedServices,
  onPaymentSuccess, 
  onBack, 
  isSubmitting, 
  setError 
}) => {
  const stripe = useStripe();
  const elements = useElements();
  
  // 🆕 État pour le mode de paiement
  const [paymentMode, setPaymentMode] = useState(null); // 'online' ou 'hotel'
  
  const [processing, setProcessing] = useState(false);
  const [clientSecret, setClientSecret] = useState('');
  const [paymentIntentId, setPaymentIntentId] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('idle');

  /**
   * 🎯 Créer le Payment Intent au chargement UNIQUEMENT si paiement en ligne
   */
  useEffect(() => {
    if (paymentMode === 'online' && !clientSecret && stripe) {
      createPaymentIntent();
    }
  }, [paymentMode, stripe]);

  /**
   * 📤 Créer le Payment Intent via BookingPaymentAPI
   */
  const createPaymentIntent = async () => {
    try {
      setPaymentStatus('creating_intent');      
      const response = await BookingPaymentAPI.createPaymentIntent({
        amount: selectedRoom.prix_total_ttc,
        currency: 'mad',
        
        customer_email: clientData.email,
        customer_name: `${clientData.prenom} ${clientData.nom}`,
        customer_phone: clientData.telephone,
        customer_country: clientData.pays,
        
        chambre_id: selectedRoom.chambre_id,
        date_debut: searchParams.check_in,
        date_fin: searchParams.check_out,
        
        services: selectedServices.map(service => ({
          service_id: service.service_id,
          quantity: service.quantity || 1,
          unit_price: service.price,
        })),
        
        idempotency_key: `b2c_${Date.now()}_${selectedRoom.chambre_id}`,
      });

      if (!response.success) {
        throw new Error(response.message || 'Erreur création Payment Intent');
      }

      const secret = response.client_secret;
      const intentId = response.payment_intent_id;

      if (!secret) {
        throw new Error('Client secret manquant dans la réponse');
      }

      setClientSecret(secret);
      setPaymentIntentId(intentId);
      setPaymentStatus('idle');

    } catch (err) {
      console.error('❌ Erreur création Payment Intent:', err);
      setPaymentStatus('error');
      setError(err.message || err.error || 'Impossible de créer le paiement. Veuillez réessayer.');
    }
  };

  /**
   * 💳 Soumettre le paiement EN LIGNE
   */
  const handleOnlinePayment = async (e) => {
    e.preventDefault();

    if (!stripe || !elements || !clientSecret) {
      setError('Le système de paiement n\'est pas prêt');
      return;
    }

    setProcessing(true);
    setError(null);

    try {

      const cardElement = elements.getElement(CardElement);

      const { error: confirmError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            email: clientData.email,
            name: `${clientData.prenom} ${clientData.nom}`,
            phone: clientData.telephone,
            address: {
              country: clientData.pays || 'MA',
            },
          },
        },
      });

      if (confirmError) {
        throw new Error(confirmError.message);
      }

      if (paymentIntent.status !== 'succeeded') {
        throw new Error('Le paiement n\'a pas abouti');
      }

      const paymentData = {
        success: true,
        paymentIntentId: paymentIntent.id,
        payment_intent_id: paymentIntent.id,
        transactionId: paymentIntent.id,
        transaction_id: paymentIntent.id,
        status: 'réussi',
        paymentMethod: 'stripe',
        payment_method: 'stripe',
        paymentDate: new Date().toISOString(),
        payment_date: new Date().toISOString(),
        amount: selectedRoom.prix_total_ttc,
        chargeId: paymentIntent.charges?.data[0]?.id,
        charge_id: paymentIntent.charges?.data[0]?.id,
        receiptUrl: paymentIntent.charges?.data[0]?.receipt_url,
        receipt_url: paymentIntent.charges?.data[0]?.receipt_url,
        metadata: {
          stripe_charge_id: paymentIntent.charges?.data[0]?.id,
          stripe_payment_intent_id: paymentIntent.id,
          receipt_url: paymentIntent.charges?.data[0]?.receipt_url,
          booking_engine: true,
          payment_mode: 'online'
        },
      };

      await onPaymentSuccess(paymentData);

    } catch (error) {
      console.error('❌ Erreur paiement:', error);
      setError(error.message || 'Erreur lors du paiement');
      setProcessing(false);
    }
  };

  /**
   * 🏨 Soumettre la réservation SANS paiement (paiement à l'hôtel)
   */
  const handleHotelPayment = async (e) => {
    e.preventDefault();
    
    setProcessing(true);
    setError(null);

    try {
      // Créer des données de paiement "pending"
      const paymentData = {
        success: true,
        paymentIntentId: null,
        payment_intent_id: null,
        transactionId: `pending_${Date.now()}`,
        transaction_id: `pending_${Date.now()}`,
        status: 'en_attente', // 🆕 Statut en attente
        paymentMethod: 'pay_at_hotel',
        payment_method: 'pay_at_hotel',
        paymentDate: new Date().toISOString(),
        payment_date: new Date().toISOString(),
        amount: selectedRoom.prix_total_ttc,
        chargeId: null,
        charge_id: null,
        receiptUrl: null,
        receipt_url: null,
        metadata: {
          booking_engine: true,
          payment_mode: 'hotel',
          payment_note: 'Paiement à effectuer à l\'arrivée à l\'hôtel'
        },
      };
      await onPaymentSuccess(paymentData);

    } catch (error) {
      console.error('❌ Erreur réservation:', error);
      setError(error.message || 'Erreur lors de la réservation');
      setProcessing(false);
    }
  };

  // 🆕 Si aucun mode sélectionné, afficher le choix
  if (!paymentMode) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Mode de paiement
          </h2>
          <p className="text-gray-600">
            Choisissez comment vous souhaitez régler votre séjour
          </p>
        </div>

        {/* Total */}
        <div className="bg-gradient-to-r from-blue-600 to-teal-600 text-white rounded-xl p-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-blue-100 text-sm mb-1">Total à payer</p>
              <p className="text-3xl font-bold">{formatPrice(selectedRoom.prix_total_ttc)}</p>
            </div>
            <Lock className="h-12 w-12 text-blue-200" />
          </div>
        </div>

        {/* Options de paiement */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Option 1: Paiement en ligne */}
          <button
            type="button"
            onClick={() => setPaymentMode('online')}
            className="relative bg-white border-2 border-gray-300 rounded-xl p-6 hover:border-blue-600 hover:shadow-lg transition-all group"
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                <CreditCard className="h-8 w-8 text-blue-600 group-hover:text-white transition-colors" />
              </div>
              
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-1">
                  Payer en ligne
                </h3>
                <p className="text-sm text-gray-600">
                  Carte bancaire · Sécurisé par Stripe
                </p>
              </div>

              <div className="flex items-center space-x-2 text-xs text-green-600">
                <Lock className="h-4 w-4" />
                <span className="font-medium">Paiement instantané et sécurisé</span>
              </div>
            </div>
          </button>

          {/* Option 2: Paiement à l'hôtel */}
          <button
            type="button"
            onClick={() => setPaymentMode('hotel')}
            className="relative bg-white border-2 border-gray-300 rounded-xl p-6 hover:border-teal-600 hover:shadow-lg transition-all group"
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center group-hover:bg-teal-600 transition-colors">
                <Hotel className="h-8 w-8 text-teal-600 group-hover:text-white transition-colors" />
              </div>
              
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-1">
                  Payer à l'hôtel
                </h3>
                <p className="text-sm text-gray-600">
                  Réglez à votre arrivée
                </p>
              </div>

              <div className="flex items-center space-x-2 text-xs text-teal-600">
                <AlertCircle className="h-4 w-4" />
                <span className="font-medium">Réservation confirmée sans paiement</span>
              </div>
            </div>
          </button>
        </div>

        {/* Info supplémentaire */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            💡 <strong>Bon à savoir :</strong> Avec le paiement en ligne, votre réservation est 
            instantanément confirmée. Avec le paiement à l'hôtel, vous réglez directement sur place.
          </p>
        </div>

        {/* Bouton retour */}
        <div className="flex justify-start">
          <button
            type="button"
            onClick={onBack}
            disabled={processing || isSubmitting}
            className="bg-gray-100 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-5 w-5 mr-2" />
            <span>Retour</span>
          </button>
        </div>
      </div>
    );
  }

  // 🏨 Mode paiement à l'hôtel
  if (paymentMode === 'hotel') {
    return (
      <form onSubmit={handleHotelPayment} className="space-y-6">
        <div>
          <button
            type="button"
            onClick={() => setPaymentMode(null)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-4 flex items-center"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Changer le mode de paiement
          </button>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Paiement à l'hôtel
          </h2>
          <p className="text-gray-600">
            Confirmez votre réservation sans paiement en ligne
          </p>
        </div>

        {/* Total */}
        <div className="bg-gradient-to-r from-teal-600 to-green-600 text-white rounded-xl p-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-teal-100 text-sm mb-1">Montant à régler à l'hôtel</p>
              <p className="text-3xl font-bold">{formatPrice(selectedRoom.prix_total_ttc)}</p>
            </div>
            <Hotel className="h-12 w-12 text-teal-200" />
          </div>
        </div>

        {/* Informations importantes */}
        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6">
          <h3 className="font-semibold text-amber-900 mb-3 flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            Informations importantes
          </h3>
          <ul className="space-y-2 text-sm text-amber-800">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Votre réservation sera confirmée sans paiement en ligne</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Le montant total sera à régler directement à l'hôtel lors de votre arrivée</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>L'hôtel accepte les cartes bancaires et les espèces</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Vous recevrez un email de confirmation avec tous les détails</span>
            </li>
          </ul>
        </div>

        {/* Boutons */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={onBack}
            disabled={processing || isSubmitting}
            className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-xl font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-5 w-5 mr-2" />
            <span>Retour</span>
          </button>
          
          <button
            type="submit"
            disabled={processing || isSubmitting}
            className="flex-1 bg-gradient-to-r from-teal-600 to-green-600 text-white py-4 rounded-xl font-semibold hover:from-teal-700 hover:to-green-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {processing || isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                <span>Confirmation...</span>
              </>
            ) : (
              <>
                <Hotel className="h-5 w-5 mr-2" />
                <span>Confirmer la réservation</span>
              </>
            )}
          </button>
        </div>
      </form>
    );
  }

  // 💳 Mode paiement en ligne (code existant)
  return (
    <form onSubmit={handleOnlinePayment} className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => setPaymentMode(null)}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-4 flex items-center"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Changer le mode de paiement
        </button>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Paiement sécurisé
        </h2>
        <p className="text-gray-600">
          Entrez vos informations de carte bancaire
        </p>
      </div>

      {/* Total */}
      <div className="bg-gradient-to-r from-blue-600 to-teal-600 text-white rounded-xl p-6">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-blue-100 text-sm mb-1">Total à payer</p>
            <p className="text-3xl font-bold">{formatPrice(selectedRoom.prix_total_ttc)}</p>
          </div>
          <Lock className="h-12 w-12 text-blue-200" />
        </div>
      </div>

      {/* État de création du Payment Intent */}
      {paymentStatus === 'creating_intent' ? (
        <div className="bg-white border-2 border-gray-300 rounded-xl p-8 text-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Initialisation du paiement sécurisé...</p>
          <p className="text-xs text-gray-500 mt-2">Connexion avec Stripe...</p>
        </div>
      ) : paymentStatus === 'error' ? (
        <div className="bg-red-50 border-2 border-red-500 rounded-xl p-6 text-center">
          <p className="text-red-600 font-semibold mb-4">Erreur d'initialisation du paiement</p>
          <button
            type="button"
            onClick={createPaymentIntent}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Réessayer
          </button>
        </div>
      ) : clientSecret ? (
        <>
          {/* Formulaire Carte */}
          <div className="bg-white border-2 border-gray-300 rounded-xl p-6">
            <div className="flex items-center mb-4">
              <CreditCard className="h-5 w-5 text-gray-400 mr-2" />
              <h3 className="font-semibold text-gray-900">Informations de carte</h3>
            </div>
            
            <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
              <CardElement options={CARD_ELEMENT_OPTIONS} />
            </div>

            <div className="mt-4 flex items-start space-x-2 text-xs text-gray-600">
              <Lock className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <p>
                Votre paiement est sécurisé par Stripe. Vos informations bancaires sont cryptées 
                et ne sont jamais stockées sur nos serveurs.
              </p>
            </div>
          </div>

          {/* Info Paiement */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              ✓ Paiement sécurisé · 
              ✓ Cryptage SSL · 
              ✓ Confirmation instantanée
            </p>
          </div>

          {/* Boutons */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={onBack}
              disabled={processing || isSubmitting}
              className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-xl font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-5 w-5 mr-2" />
              <span>Retour</span>
            </button>
            
            <button
              type="submit"
              disabled={!stripe || processing || isSubmitting}
              className="flex-1 bg-gradient-to-r from-green-600 to-teal-600 text-white py-4 rounded-xl font-semibold hover:from-green-700 hover:to-teal-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {processing || isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  <span>Traitement...</span>
                </>
              ) : (
                <>
                  <Lock className="h-5 w-5 mr-2" />
                  <span>Payer {formatPrice(selectedRoom.prix_total_ttc)}</span>
                </>
              )}
            </button>
          </div>
        </>
      ) : null}
    </form>
  );
};

export default Step3Payment;
// src/components/steps/Step4Paiement/Step4Paiement.jsx

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { useReservationSubmit } from "../../../hooks/useReservationSubmit";
import { PaymentAPI } from "../../../../../../api/Agence/paymentApi";
import { calculateNights } from "../../../../../../utils/helpers/reservationHelpers";

import PaymentMethodSelector from "./PaymentMethodSelector";
import StripePaymentForm from "./StripePaymentForm";
import PaymentSummary from "./PaymentSummary";
import PaymentConfirmation from "./PaymentConfirmation";

// ✅ Initialiser Stripe avec votre clé publique
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const Step4Paiement = ({ reservation, bookingData, updateReservation }) => {
  const navigate = useNavigate();
  const { submitReservation, loading, error, success, reservationId } = useReservationSubmit();

  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [paymentStatus, setPaymentStatus] = useState("idle");
  const [clientSecret, setClientSecret] = useState("");
  const [paymentIntentId, setPaymentIntentId] = useState("");
  const [showDebugData, setShowDebugData] = useState(false);
  const [preparedData, setPreparedData] = useState(null);

  const nights = calculateNights(reservation.stay.checkIn, reservation.stay.checkOut);
  const totalAmount = bookingData.pricing.totalTTC + (reservation.pricing.extrasTotal || 0);

  /**
   * 🎯 Créer le Payment Intent au chargement
   */
  useEffect(() => {
    if (paymentMethod === "stripe" && !clientSecret) {
      createPaymentIntent();
    }
  }, [paymentMethod]);

  /**
   * 📤 Créer le Payment Intent
   */
  const createPaymentIntent = async () => {
    try {
      setPaymentStatus("creating_intent");

      const response = await PaymentAPI.createPaymentIntent({
        chambre_id: reservation.stay.roomId,
        date_debut: reservation.stay.checkIn,
        date_fin: reservation.stay.checkOut,
        montant_ttc: totalAmount,
        code_pays: reservation.client.nationalite || 'MA',
        idAgence: reservation.metadata.agencyId,
        services: reservation.services.extras.map(extra => ({
          service_id: extra.id,
          quantity: extra.quantity || 1,
          unit_price: extra.price,
        })),
        client_email: reservation.client.email,
        client_nom: reservation.client.nom,
        idempotency_key: `idem_${Date.now()}_${reservation.stay.roomId}`,
      });

      if (response.success) {
        setClientSecret(response.client_secret);
        setPaymentIntentId(response.payment_intent_id);
        setPaymentStatus("idle");
      } else {
        throw new Error(response.message || 'Erreur création Payment Intent');
      }

    } catch (err) {
      console.error('❌ Erreur création Payment Intent:', err);
      setPaymentStatus("error");
      alert('Impossible de créer le paiement. Veuillez réessayer.');
    }
  };

  /**
   * ✅ Gérer le succès du paiement Stripe
   */
// Step4Paiement.jsx

const handleStripePaymentSuccess = async (stripeResponse) => {
  try {
    setPaymentStatus("processing");

    const paymentData = {
      success: true,
      paymentIntentId: stripeResponse.id,
      payment_intent_id: stripeResponse.id,  
      transactionId: stripeResponse.id,
      transaction_id: stripeResponse.id,                  
      status: 'succeeded',
      paymentMethod: 'stripe',
      payment_method: 'stripe',                           
      paymentDate: new Date().toISOString(),
      payment_date: new Date().toISOString(),             
      metadata: {
        stripe_charge_id: stripeResponse.id,
        receipt_url: stripeResponse.receipt_url,
        agency_payment: true
      }
    };

    // Soumettre la réservation
    const result = await submitReservation(reservation, bookingData, paymentData);

    // ✅ Mettre à jour la réservation avec les données de confirmation
    updateReservation({
      metadata: {
        ...reservation.metadata,
        status: 'confirmed',
        reservationId: result.reservation_id,
        factureId: result.facture_id, 
        numeroFacture: result.numero_facture, 
        pdfUrl: result.pdf_url, 
        reference: result.reference,
        confirmationDate: new Date().toISOString()
      },
      // ✅ Ajouter les infos de paiement
      payment: {
        ...paymentData,
        amount: result.montant_total,
        cardNumber: '**** **** **** ' + stripeResponse.payment_method_details?.card?.last4 || '****'
      }
    });

    setPaymentStatus("success");
  } catch (err) {
    console.error('❌ Erreur complète:', err);
    setPaymentStatus("error");
    
    const errorMessage = err.message || err.error || 'Erreur inconnue';
    alert(`Erreur: ${errorMessage}`);
  }
};

  /**
   * ❌ Gérer l'erreur du paiement
   */
  const handlePaymentError = (error) => {
    console.error('❌ Erreur paiement:', error);
    setPaymentStatus("error");
    alert(`Échec du paiement: ${error.message || 'Erreur inconnue'}`);
  };

  /**
   * 💰 Gérer le paiement manuel (virement, espèces)
   */
  const handleManualPayment = async () => {
    try {
      setPaymentStatus("processing");

      const paymentData = {
        success: true,
        paymentIntentId: null,
        payment_intent_id: null,
        transactionId: `${paymentMethod}_${Date.now()}`,
        transaction_id: `${paymentMethod}_${Date.now()}`,
        status: 'succeeded',
        paymentMethod: paymentMethod,
        payment_method: paymentMethod,
        paymentDate: new Date().toISOString(),
        payment_date: new Date().toISOString(),
        metadata: {
          agency_payment: true,
          manual_payment: true,
          payment_type: paymentMethod
        }
      };

      const result = await submitReservation(reservation, bookingData, paymentData);
      
      // ✅ Mettre à jour la réservation
      updateReservation({
        metadata: {
          ...reservation.metadata,
          status: 'confirmed',
          reservationId: result.reservation_id,
          factureId: result.facture_id, 
          numeroFacture: result.numero_facture, 
          pdfUrl: result.pdf_url,
          reference: result.reference,
          confirmationDate: new Date().toISOString()
        },
        payment: {
          ...paymentData,
          amount: result.montant_total
        }
      });

      setPaymentStatus("success");

      // ✅ Ne pas navigate

    } catch (err) {
      console.error('❌ Erreur:', err);
      setPaymentStatus("error");
    }
  };

  /**
   * 🔍 Préparer les données pour debug (optionnel)
   */
  const prepareDebugData = () => {
    const pricing = bookingData.pricing;
    // ... (utiliser la fonction prepareReservationData du hook)
    setPreparedData({
      // Données préparées pour l'affichage
      totalAmount,
      nights,
      pricing,
    });
  };

  useEffect(() => {
    prepareDebugData();
  }, [reservation, bookingData]);

  // Si succès, afficher la confirmation
  if (paymentStatus === "success" || success) {
    return <PaymentConfirmation reservationId={reservationId} />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
        <h2 className="text-3xl font-bold mb-2">💳 Paiement de la Réservation</h2>
        <p className="text-blue-100">
          Finalisez le paiement pour le compte de votre client
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne Gauche - Formulaire */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Sélection du mode de paiement */}
          <PaymentMethodSelector
            selectedMethod={paymentMethod}
            onMethodChange={setPaymentMethod}
            disabled={loading || paymentStatus === "processing"}
          />

          {/* Formulaire de paiement */}
          {paymentMethod === "stripe" ? (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span className="text-2xl">💳</span>
                Paiement par Carte Bancaire
              </h3>

              {paymentStatus === "creating_intent" ? (
                <div className="text-center p-8">
                  <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-gray-600">Initialisation du paiement...</p>
                </div>
              ) : clientSecret ? (
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <StripePaymentForm
                    amount={totalAmount}
                    clientSecret={clientSecret}
                    onSuccess={handleStripePaymentSuccess}
                    onError={handlePaymentError}
                    disabled={loading || paymentStatus === "processing"}
                  />
                </Elements>
              ) : (
                <div className="text-center p-8 text-red-600">
                  Erreur d'initialisation du paiement
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                {paymentMethod === "bank_transfer" && <span className="text-2xl">🏦</span>}
                {paymentMethod === "cash" && <span className="text-2xl">💵</span>}
                {paymentMethod === "bank_transfer" ? "Virement Bancaire" : "Paiement en Espèces"}
              </h3>

              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 mb-2">ℹ️ Instructions</h4>
                  {paymentMethod === "bank_transfer" ? (
                    <div className="text-sm text-blue-800 space-y-2">
                      <p>Effectuez le virement vers :</p>
                      <ul className="list-disc list-inside ml-2">
                        <li>Banque : Attijariwafa Bank</li>
                        <li>IBAN : MA64 0011 0000 0000 0123 4567 89</li>
                        <li>Bénéficiaire : Hotel Platform</li>
                        <li>Référence : REF-{Date.now()}</li>
                      </ul>
                    </div>
                  ) : (
                    <div className="text-sm text-blue-800">
                      <p>Le paiement en espèces sera effectué lors du check-in à l'hôtel.</p>
                    </div>
                  )}
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-800">
                    ⚠️ En confirmant, vous attestez que le paiement sera effectué par l'agence 
                    pour le compte du client.
                  </p>
                </div>

                <button
                  onClick={handleManualPayment}
                  disabled={loading || paymentStatus === "processing"}
                  className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 
                           text-white font-bold rounded-lg transition-colors duration-200
                           flex items-center justify-center gap-2"
                >
                  {loading || paymentStatus === "processing" ? (
                    <>
                      <div className="animate-spin h-5 w-5 border-3 border-white border-t-transparent rounded-full"></div>
                      <span>Traitement en cours...</span>
                    </>
                  ) : (
                    <>
                      <span>✓</span>
                      <span>Confirmer la Réservation</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Messages d'erreur */}
          {error && (
            <div className="bg-red-50 border-2 border-red-500 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl">❌</span>
                <div>
                  <h4 className="font-bold text-red-900 mb-1">Erreur</h4>
                  <p className="text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Colonne Droite - Récapitulatif */}
        <div className="lg:col-span-1">
          <PaymentSummary
            reservation={reservation}
            bookingData={bookingData}
            nights={nights}
            totalAmount={totalAmount}
          />

          {/* Bouton Debug (en dev seulement) */}
          {import.meta.env.DEV && (
            <>
              <button
                onClick={() => setShowDebugData(!showDebugData)}
                className="w-full mt-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 
                         rounded-lg text-sm font-medium transition-colors"
              >
                🔍 {showDebugData ? "Masquer" : "Afficher"} Debug
              </button>

              {showDebugData && preparedData && (
                <div className="mt-4 bg-gray-900 rounded-lg p-4 overflow-auto max-h-96">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-white font-semibold text-sm">📋 Données</h4>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(JSON.stringify(preparedData, null, 2));
                        alert('✅ Copié !');
                      }}
                      className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                    >
                      Copier
                    </button>
                  </div>
                  <pre className="text-xs text-green-400 overflow-auto">
                    {JSON.stringify(preparedData, null, 2)}
                  </pre>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Step4Paiement;
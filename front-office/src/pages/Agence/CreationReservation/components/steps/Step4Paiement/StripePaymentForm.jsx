import React, { useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

const StripePaymentForm = ({ amount, clientSecret, onSuccess, onError, disabled }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [cardComplete, setCardComplete] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);
    setErrorMessage("");

    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: "Client de l'agence",
          }
        }
      });

      if (error) {
        setErrorMessage(error.message);
        onError(error);
      } else if (paymentIntent.status === "succeeded") {
        onSuccess(paymentIntent);
      }
    } catch (err) {
      setErrorMessage("Erreur de connexion au serveur");
      onError(err);
    } finally {
      setProcessing(false);
    }
  };

  // ✅ Options de style améliorées pour CardElement
  const cardElementOptions = {
    style: {
      base: {
        fontSize: "18px",
        color: "#1a202c",
        fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
        fontSmoothing: "antialiased",
        "::placeholder": {
          color: "#9ca3af"
        },
        // ✅ Ajout de padding pour plus de confort
        padding: "12px",
      },
      invalid: {
        color: "#ef4444",
        iconColor: "#ef4444"
      },
      complete: {
        color: "#10b981",
        iconColor: "#10b981"
      }
    },
    hidePostalCode: false, // Afficher le code postal
  };

  // ✅ Surveiller si la carte est complète
  const handleCardChange = (event) => {
    setCardComplete(event.complete);
    if (event.error) {
      setErrorMessage(event.error.message);
    } else {
      setErrorMessage("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      
      {/* ✅ Label explicite au-dessus du CardElement */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          💳 Informations de Carte Bancaire
        </label>
        
        {/* ✅ Conteneur du CardElement avec style amélioré */}
        <div className="relative">
          <div className="p-4 border-2 border-gray-300 rounded-lg bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200 transition-all duration-200 shadow-sm hover:shadow-md">
            <CardElement 
              options={cardElementOptions}
              onChange={handleCardChange}
            />
          </div>
          
          {/* ✅ Indicateur de carte valide */}
          {cardComplete && !errorMessage && (
            <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>

        {/* ✅ Aide contextuelle */}
        <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          Entrez votre numéro de carte, date d'expiration, CVC et code postal
        </p>
      </div>

      {/* ✅ Message d'erreur avec style amélioré */}
      {errorMessage && (
        <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-lg animate-shake">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">
                {errorMessage}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Récapitulatif du montant */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-200">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Montant à payer :</span>
          <div className="text-right">
            <div className="text-3xl font-bold text-blue-700">
              {amount.toFixed(2)} MAD
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Toutes taxes comprises
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-blue-200">
          <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
          </svg>
          <p className="text-xs text-gray-600">
            Paiement 100% sécurisé par Stripe
          </p>
        </div>
      </div>

      {/* ✅ Cartes acceptées */}
      <div className="flex items-center justify-center gap-3 py-3 border-t border-gray-200">
        <span className="text-xs text-gray-500">Cartes acceptées :</span>
        <div className="flex gap-2">
          <img src="https://js.stripe.com/v3/fingerprinted/img/visa-729c05c240c4bdb47b03ac81d9945bfe.svg" alt="Visa" className="h-6" />
          <img src="https://js.stripe.com/v3/fingerprinted/img/mastercard-4d8844094130711885b5e41b28c9848f.svg" alt="Mastercard" className="h-6" />
          <img src="https://js.stripe.com/v3/fingerprinted/img/amex-a49b82f46c5cd6a96a6e418a6ca1717c.svg" alt="Amex" className="h-6" />
        </div>
      </div>

      {/* ✅ Bouton de paiement */}
      <button
        type="submit"
        disabled={!stripe || processing || disabled || !cardComplete}
        className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed
                 text-white font-bold rounded-xl transition-all duration-200
                 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5
                 disabled:transform-none disabled:shadow-none"
      >
        {processing ? (
          <>
            <div className="animate-spin h-5 w-5 border-3 border-white border-t-transparent rounded-full"></div>
            <span>Traitement en cours...</span>
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
            <span>Payer {amount.toFixed(2)} MAD</span>
          </>
        )}
      </button>

      {/* ✅ Message de sécurité */}
      <div className="text-center">
        <p className="text-xs text-gray-500 flex items-center justify-center gap-1">
          <svg className="w-3 h-3 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          Vos informations de paiement sont cryptées et sécurisées
        </p>
      </div>
    </form>
  );
};

export default StripePaymentForm;
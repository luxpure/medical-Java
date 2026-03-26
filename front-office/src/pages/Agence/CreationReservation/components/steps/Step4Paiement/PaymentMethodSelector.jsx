// components/steps/Step4Paiement/PaymentMethodSelector.jsx
import React from "react";

const PaymentMethodSelector = ({ selectedMethod, onMethodChange, disabled }) => {
  const paymentMethods = [
    {
      id: "stripe",
      name: "Carte Bancaire",
      icon: "💳",
      description: "Paiement immédiat par carte",
      badge: "Recommandé"
    },
    {
      id: "bank_transfer",
      name: "Virement Bancaire",
      icon: "🏦",
      description: "Paiement par virement"
    },
    {
      id: "cash",
      name: "Espèces",
      icon: "💵",
      description: "Paiement à l'hôtel"
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h3 className="text-xl font-bold mb-4">Mode de Paiement</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {paymentMethods.map((method) => (
          <button
            key={method.id}
            onClick={() => onMethodChange(method.id)}
            disabled={disabled}
            className={`relative p-4 rounded-lg border-2 transition-all duration-200 text-left
                       ${selectedMethod === method.id
                         ? "border-blue-600 bg-blue-50 shadow-md"
                         : "border-gray-200 hover:border-gray-300 bg-white"
                       } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
          >
            {method.badge && selectedMethod === method.id && (
              <span className="absolute -top-2 -right-2 px-2 py-1 bg-green-500 text-white 
                             text-xs font-bold rounded-full">
                {method.badge}
              </span>
            )}
            
            <div className="text-3xl mb-2">{method.icon}</div>
            <h4 className="font-bold text-gray-900 mb-1">{method.name}</h4>
            <p className="text-sm text-gray-600">{method.description}</p>
            
            {selectedMethod === method.id && (
              <div className="mt-2 flex items-center gap-1 text-blue-600 text-sm font-semibold">
                <span>✓</span>
                <span>Sélectionné</span>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PaymentMethodSelector;
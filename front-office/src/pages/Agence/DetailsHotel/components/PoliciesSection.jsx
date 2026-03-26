import React from 'react';
import { Check, X, Info, Clock, Shield, CreditCard, Wallet, Landmark, Receipt } from 'lucide-react';
import { hotelHelpers } from '../../../../utils/helpers/hotelHelpers';

const PoliciesSection = ({ politiques }) => {
  // Fonction pour mapper les modalités de paiement aux icônes et libellés
  const getPaymentMethodInfo = (method) => {
    const paymentMethods = {
      'especes': { icon: Wallet, label: 'Espèces', color: 'text-green-600' },
      'carte_debit': { icon: CreditCard, label: 'Carte de débit', color: 'text-blue-600' },
      'carte_credit': { icon: CreditCard, label: 'Carte de crédit', color: 'text-blue-600' },
      'cheque': { icon: Receipt, label: 'Chèque', color: 'text-purple-600' },
      'virement': { icon: Landmark, label: 'Virement bancaire', color: 'text-indigo-600' },
      'prelevement': { icon: CreditCard, label: 'Prélèvement', color: 'text-orange-600' }
    };
    
    return paymentMethods[method] || { icon: CreditCard, label: method, color: 'text-gray-600' };
  };

  // Fonction pour afficher les politiques d'annulation
  const renderAnnulationPolicy = () => {
    if (!politiques?.annulation) return null;

    // Si c'est un objet avec type et description
    if (politiques.annulation.type && politiques.annulation.description) {
      return (
        <div className={`p-4 rounded-lg border ${hotelHelpers.getPolitiqueColor(politiques.annulation.type)}`}>
          <p className="font-medium capitalize mb-1">{politiques.annulation.type}</p>
          <p className="text-sm">{politiques.annulation.description}</p>
        </div>
      );
    }
    
    // Fallback pour l'ancien format
    return (
      <div className={`p-4 rounded-lg border ${hotelHelpers.getPolitiqueColor('flexible')}`}>
        <p className="font-medium mb-1">Politique d'annulation</p>
        <p className="text-sm">{politiques.annulation}</p>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Politiques de l'hôtel</h2>
      
      <div className="space-y-6">
        {/* Check-in/out */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <Clock className="w-5 h-5 mr-2 text-blue-600" />
            Horaires
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Check-in</p>
              <p className="text-lg font-semibold text-gray-900">{politiques?.checkin || '14:00'}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Check-out</p>
              <p className="text-lg font-semibold text-gray-900">{politiques?.checkout || '12:00'}</p>
            </div>
          </div>
        </div>
        
        {/* Annulation */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <Shield className="w-5 h-5 mr-2 text-blue-600" />
            Politique d'annulation
          </h3>
          <div className="space-y-2">
            {renderAnnulationPolicy()}
          </div>
        </div>
        
        {/* Autres politiques */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <Info className="w-5 h-5 mr-2 text-blue-600" />
            Informations importantes
          </h3>
          <div className="space-y-3">            
            {/* Animaux */}
            <div className="flex items-start">
              {politiques?.animaux?.includes('acceptés') || politiques?.animaux?.includes('acceptes') ? (
                <Check className="w-5 h-5 text-green-600 mr-3 mt-0.5 shrink-0" />
              ) : (
                <X className="w-5 h-5 text-red-600 mr-3 mt-0.5 shrink-0" />
              )}
              <div>
                <p className="font-medium text-gray-900 mb-1">Animaux</p>
                <p className="text-sm text-gray-600">{politiques?.animaux || 'Les animaux de compagnie ne sont pas acceptés'}</p>
              </div>
            </div>
            
            {/* Paiement */}
            <div className="flex items-start">
              <CreditCard className="w-5 h-5 text-blue-600 mr-3 mt-0.5 shrink-0 " />
              <div className="flex-1">
                <p className="font-medium text-gray-900 mb-2">Moyens de paiement acceptés</p>
                <div className="flex flex-wrap gap-3">
                  {politiques?.paiement?.modalites && Array.isArray(politiques.paiement.modalites) ? (
                    politiques.paiement.modalites.map((modalite, index) => {
                      const methodInfo = getPaymentMethodInfo(modalite);
                      const IconComponent = methodInfo.icon;
                      
                      return (
                        <div 
                          key={index} 
                          className="flex items-center bg-gray-50 px-3 py-2 rounded-lg border border-gray-200"
                        >
                          <IconComponent className={`w-4 h-4 mr-2 ${methodInfo.color}`} />
                          <span className="text-sm text-gray-700">{methodInfo.label}</span>
                        </div>
                      );
                    })
                  ) : (
                    // Fallback si pas de modalités spécifiques
                    <div className="flex flex-wrap gap-3">
                      <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                        <CreditCard className="w-4 h-4 mr-2 text-blue-600" />
                        <span className="text-sm text-gray-700">Carte bancaire</span>
                      </div>
                      <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                        <Wallet className="w-4 h-4 mr-2 text-green-600" />
                        <span className="text-sm text-gray-700">Espèces</span>
                      </div>
                      <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                        <Landmark className="w-4 h-4 mr-2 text-indigo-600" />
                        <span className="text-sm text-gray-700">Virement</span>
                      </div>
                    </div>
                  )}
                </div>
                {politiques?.paiement?.delai_jours && (
                  <p className="text-xs text-gray-500 mt-2">
                    Délai de paiement : {politiques.paiement.delai_jours} jours
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoliciesSection;
import { CreditCard, Info } from 'lucide-react';

const PaymentInformationSection = ({ 
  pricing, 
  formData, 
  onInputChange 
}) => {
  // Vérifie si une chambre a été sélectionnée
  const isRoomSelected = formData.chambre_id && pricing.total_ttc > 0;

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl md:rounded-2xl p-4 md:p-6">
        <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-3 md:mb-4 flex items-center gap-2">
          <CreditCard className="h-4 w-4 md:h-5 md:w-5 text-green-600" />
          Informations de paiement
        </h3>

        <div className="space-y-3 md:space-y-4">
          {/* Récapitulatif des prix */}
          <div className="bg-white rounded-xl p-3 md:p-4 space-y-2 md:space-y-3 shadow-sm border border-green-100 min-h-[150px] flex flex-col justify-center">
            
            {/* ETAT : AUCUNE CHAMBRE SÉLECTIONNÉE */}
            {!isRoomSelected ? (
              <div className="text-center py-4 animate-pulse">
                <Info className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-400 font-medium">
                  En attente de sélection <br/> d'une chambre...
                </p>
              </div>
            ) : (
              /* ETAT : CHAMBRE SÉLECTIONNÉE (AFFICHE LE DÉTAIL) */
              <div className="animate-in fade-in slide-in-from-top-1 duration-300">
                <div className="flex justify-between items-center text-xs md:text-sm">
                  <span className="text-gray-600 flex items-center gap-1.5">Total Chambre</span>
                  <span className="font-bold text-gray-900">{pricing.prix_chambre.toFixed(2)} MAD</span>
                </div>
                
                <div className="border-t border-green-100 my-2"></div>
                
                <div className="flex justify-between items-center text-xs md:text-sm mb-1">
                  <span className="text-gray-600">Total HT</span>
                  <span className="font-bold text-gray-900">{pricing.total_ht.toFixed(2)} MAD</span>
                </div>
                
                <div className="flex justify-between items-center text-xs md:text-sm mb-1">
                  <span className="text-gray-600">TVA (10%)</span>
                  <span className="font-bold text-gray-900">{pricing.tva.toFixed(2)} MAD</span>
                </div>
                
                <div className="flex justify-between items-center text-xs md:text-sm">
                  <span className="text-gray-600">Taxe séjour</span>
                  <span className="font-bold text-gray-900">{pricing.taxe_sejour.toFixed(2)} MAD</span>
                </div>
                
                <div className="border-t-2 border-green-200 mt-2 pt-2"></div>
                
                <div className="flex justify-between items-center">
                  <span className="text-base md:text-lg font-bold text-gray-900">Total TTC</span>
                  <span className="text-xl md:text-2xl font-bold text-green-600">
                    {pricing.total_ttc.toFixed(2)} MAD
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* État du paiement et Méthode (Désactivés si pas de chambre) */}
          <div className={`${!isRoomSelected ? 'opacity-50 pointer-events-none' : ''} transition-opacity duration-300`}>
             <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1 md:mb-2 flex items-center gap-1.5">
               État du paiement
             </label>
             {/* ... votre select etat_paiement ... */}
             <select
               name="etat_paiement"
               value={formData.etat_paiement}
               onChange={onInputChange}
               disabled={!isRoomSelected}
               className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl text-sm md:text-base bg-white focus:border-green-500 outline-none"
             >
               <option value="Non payé">❌ Non payé</option>
               <option value="Acompte">⏳ Acompte (30%)</option>
               <option value="Payé">✅ Payé (100%)</option>
             </select>

             {/* Info acompte dynamique */}
             {isRoomSelected && formData.etat_paiement === 'Acompte' && (
               <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg animate-in zoom-in-95 duration-200">
                 <p className="text-xs text-yellow-700">
                   Acompte de 30% = <strong>{(pricing.total_ttc * 0.3).toFixed(2)} MAD</strong>
                 </p>
               </div>
             )}
          </div>

          {/* Méthode de paiement */}
          <div className={`${!isRoomSelected ? 'opacity-50 pointer-events-none' : ''} mt-4`}>
             <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1">
               Méthode de paiement
             </label>
             <select
               name="methode_paiement"
               value={formData.methode_paiement}
               onChange={onInputChange}
               disabled={!isRoomSelected}
               className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl text-sm bg-white"
             >
               <option value="">Sélectionner une méthode</option>
               <option value="Espèces">💵 Espèces</option>
               <option value="Carte bancaire">💳 Carte bancaire</option>
               <option value="Virement">🏦 Virement bancaire</option>
             </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentInformationSection;
import { useState, useEffect } from "react";
import { CreditCard, XCircle, DollarSign, Hash, Loader, Wallet } from "lucide-react";

const PaymentModal = ({ facture, onClose, onConfirm, isLoading }) => {
  const [montant, setMontant] = useState("");
  const [methode, setMethode] = useState("");
  const [transactionRef, setTransactionRef] = useState("");

  // 🧮 Calcul du reste à payer
  const montantTotal = parseFloat(facture.montant_total || 0);
  const montantPaye = parseFloat(facture.montant_paye || 0);
  const resteAPayer = montantTotal - montantPaye;

  // 🧠 Pré-remplir le champ avec le reste à payer
  useEffect(() => {
    setMontant(resteAPayer.toFixed(2));
  }, [facture]);

  // ✅ Validation avant soumission
  const handleSubmit = () => {
    if (!montant || montant <= 0) return;
    onConfirm({
      factureId: facture.facture_id,
      data: {
        montant: parseFloat(montant),
        methode,
        transaction_ref: transactionRef,
      },
    });
  };

  const canSubmit = montant && methode && !isLoading;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-auto max-h-[90vh]">
        
        {/* 🔹 HEADER */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                <CreditCard className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white">
                Paiement de la facture
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 p-1 rounded-full transition-colors"
            >
              <XCircle className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* 🔹 INFOS FACTURE */}
        <div className="p-6 border-b border-gray-200 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">N° Facture :</span>
            <span className="font-bold text-gray-900">{facture.numero_facture}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">Client :</span>
            <span className="text-gray-900">{facture.client}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">Montant total :</span>
            <span className="font-semibold text-gray-900">{montantTotal.toFixed(2)} DH</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">Déjà payé :</span>
            <span className="text-green-600 font-semibold">{montantPaye.toFixed(2)} DH</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">Reste à payer :</span>
            <span className="text-red-600 font-bold text-lg">{resteAPayer.toFixed(2)} DH</span>
          </div>
        </div>

        {/* 🔹 FORMULAIRE PAIEMENT */}
        <div className="p-6 space-y-5">
          {/* Montant à payer */}
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <DollarSign className="h-4 w-4 mr-2" />
              Montant à payer
            </label>
            <input
              type="number"
              placeholder="0.00"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
              value={montant}
              onChange={(e) => {
                let value = parseFloat(e.target.value);
                if (value > resteAPayer) value = resteAPayer;
                if (value < 0 || isNaN(value)) value = 0;
                setMontant(value);
              }}
              max={resteAPayer}
              min="0"
              step="0.01"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Montant maximum : {resteAPayer.toFixed(2)} DH</span>
              <button
                type="button"
                onClick={() => setMontant(resteAPayer.toFixed(2))}
                className="text-green-600 hover:text-green-700 font-medium"
              >
                Renseigner le reste à payer
              </button>
            </div>
          </div>

          {/* Méthode de paiement */}
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Wallet className="h-4 w-4 mr-2" />
              Méthode de paiement
            </label>
            <select
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
              value={methode}
              onChange={(e) => setMethode(e.target.value)}
            >
              <option value="">Sélectionnez une méthode</option>
              <option value="carte">Carte bancaire</option>
              <option value="cash">Espèces</option>
              <option value="virement">Virement bancaire</option>
              <option value="chèque">Chèque</option>
              <option value="mobile">Paiement mobile</option>
            </select>
          </div>

          {/* Référence transaction 
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Hash className="h-4 w-4 mr-2" />
              Référence transaction
            </label>
            <input
              type="text"
              placeholder="Ex: TRX123456789"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
              value={transactionRef}
              onChange={(e) => setTransactionRef(e.target.value)}
            />
          </div>*/}

          {/* 🔘 Boutons */}
          <div className="flex space-x-3 mt-6 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
            >
              Annuler
            </button>

            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <Loader className="h-4 w-4 animate-spin mr-2" />
                  Traitement...
                </>
              ) : (
                "Confirmer le paiement"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;

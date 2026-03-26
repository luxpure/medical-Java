// components/PaymentModal.jsx

import { X, CreditCard, DollarSign, Repeat, Home, Download, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";

const PaymentModal = ({ isOpen, onClose, onPayer, onFactureALaChambre, reservation, loading }) => {
  const [formData, setFormData] = useState({
    montant: '',
    methode: 'cash',
    transaction_ref: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen && reservation) {
      setFormData({
        montant: reservation.balance || reservation.final_price || '',
        methode: 'cash',
        transaction_ref: '',
      });
      setErrors({});
    }
  }, [isOpen, reservation]);

  const paymentMethods = [
    { value: 'cash',     label: 'Espèces',        icon: DollarSign },
    { value: 'card',     label: 'Carte bancaire',  icon: CreditCard },
    { value: 'transfer', label: 'Virement',        icon: Repeat     },
  ];

  const validateForm = () => {
    const newErrors = {};
    const amount  = parseFloat(formData.montant);
    const balance = parseFloat(reservation?.balance || reservation?.final_price || 0);

    if (!formData.montant || amount <= 0) {
      newErrors.montant = "Le montant doit être supérieur à 0";
    }
    if (amount > balance) {
      newErrors.montant = `Maximum : ${balance.toFixed(2)} MAD`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    onPayer(reservation?.id, {
      montant:         parseFloat(formData.montant),
      methode:         formData.methode,
      transaction_ref: formData.transaction_ref || null,
    });
  };

  const handleChargeToRoom = () => {
    if (!window.confirm("Facturer ce service à la chambre du client ?")) return;
    onFactureALaChambre(reservation?.id);
  };

  if (!isOpen) return null;

  const balance     = parseFloat(reservation?.balance || reservation?.final_price || 0);
  const paidAmount  = parseFloat(reservation?.paid_amount || 0);
  const finalPrice  = parseFloat(reservation?.final_price || 0);
  const isGuest     = reservation?.client_type === 'guest';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[95vh] flex flex-col overflow-hidden">
        
        {/* Header - Statique */}
        <div className="border-b border-gray-200 px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">Paiement du service</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1 line-clamp-1">
              {reservation?.service?.name} — #{reservation?.id}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Corps du modal - Scrollable */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 custom-scrollbar">
          
          {/* Résumé financier */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Total :</span>
              <span className="font-semibold">{finalPrice.toFixed(2)} MAD</span>
            </div>
            {paidAmount > 0 && (
              <div className="flex justify-between text-sm text-green-700">
                <span>Déjà payé :</span>
                <span className="font-medium">- {paidAmount.toFixed(2)} MAD</span>
              </div>
            )}
            <div className="pt-2 border-t border-blue-200 flex justify-between items-baseline">
              <span className="font-semibold text-gray-900">Reste à payer :</span>
              <span className="text-xl sm:text-2xl font-black text-blue-600">{balance.toFixed(2)} MAD</span>
            </div>
          </div>

          {/* Option : Facturer à la chambre */}
          {isGuest && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
              {/* CHANGEMENT : flex-col sur mobile, flex-row sur tablette */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex gap-3 items-start">
                  <Home className="h-5 w-5 text-indigo-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-indigo-900">Facturer à la chambre</p>
                    <p className="text-xs text-indigo-700 mt-0.5">Ajouté à la facture globale.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleChargeToRoom}
                  disabled={loading}
                  className="w-full sm:w-auto px-6 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-all font-bold"
                >
                  {loading ? '...' : 'Facturer'}
                </button>
              </div>
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
            <div className="relative flex justify-center text-xs uppercase tracking-wider"><span className="bg-white px-3 text-gray-400 font-medium">Paiement direct</span></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Montant */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Montant à encaisser</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">MAD</div>
                <input
                  type="number"
                  value={formData.montant}
                  onChange={(e) => setFormData(prev => ({ ...prev, montant: e.target.value }))}
                  className={`w-full pl-14 pr-4 py-3 border-2 rounded-xl focus:ring-4 focus:ring-blue-100 transition-all outline-none text-lg font-semibold
                    ${errors.montant ? 'border-red-300' : 'border-gray-200 focus:border-blue-500'}`}
                />
              </div>
              
              {/* Raccourcis - Scroll horizontal sur mobile si nécessaire */}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => setFormData(p => ({ ...p, montant: (balance / 2).toFixed(2) }))}
                  className="px-4 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 rounded-full font-medium transition-colors">50%</button>
                <button type="button" onClick={() => setFormData(p => ({ ...p, montant: balance.toFixed(2) }))}
                  className="px-4 py-1.5 text-xs bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors">Totalité</button>
              </div>
            </div>

            {/* Méthodes - CHANGEMENT : grid-cols-2 par défaut, sm:grid-cols-3 */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Méthode</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                {paymentMethods.map(({ value, label, icon: Icon }) => (
                  <label key={value} className={`flex flex-col items-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-all
                      ${formData.methode === value ? 'border-blue-600 bg-blue-50' : 'border-gray-100 hover:bg-gray-50'}`}>
                    <input type="radio" name="methode" value={value} checked={formData.methode === value}
                      onChange={(e) => setFormData(p => ({ ...p, methode: e.target.value }))} className="sr-only" />
                    <Icon className={`h-5 w-5 ${formData.methode === value ? 'text-blue-600' : 'text-gray-400'}`} />
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-tight">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Actions - CHANGEMENT : flex-col-reverse sur mobile */}
            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 px-4 text-gray-500 font-bold hover:bg-gray-50 rounded-xl transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold shadow-lg shadow-blue-200 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <DollarSign className="h-5 w-5" />
                {loading ? 'Traitement...' : 'Encaisser maintenant'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
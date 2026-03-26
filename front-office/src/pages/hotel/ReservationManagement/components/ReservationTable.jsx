// components/ReservationTable.jsx
import React, { useState, memo } from 'react';
import { 
  Check, X, User, Edit3, Download, Loader, Calendar, 
  CreditCard, Building2, Globe, Briefcase, Hotel, Plus 
} from 'lucide-react';
import DataTable from '../../../../components/common/UI/DataTable';

const SOURCE_CONFIG = {
  interne: {
    label: "Interne",
    icon: Building2,
    className: "bg-blue-100 text-blue-800 border border-blue-200",
  },
  site_web: {
    label: "Site Web",
    icon: Globe,
    className: "bg-green-100 text-green-800 border border-green-200",
  },
  agence: {
    label: "Agence",
    icon: Briefcase,
    className: "bg-purple-100 text-purple-800 border border-purple-200",
  },
  OTA: {
    label: "OTA",
    icon: Hotel,
    className: "bg-orange-100 text-orange-800 border border-orange-200",
  },
};

const PaymentModal = memo(({ 
  isOpen, 
  reservation, 
  amount, 
  onAmountChange, 
  onSubmit, 
  onClose, 
  isProcessing, 
  errorMessage, 
  isConfirmMode 
}) => {
  if (!isOpen || !reservation) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md mx-4">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            {isConfirmMode ? '✓ Confirmer la réservation' : '💳 Enregistrer un paiement'}
          </h2>
          <p className="text-sm text-gray-600">
            Réservation <span className="font-mono font-semibold">{reservation.reference}</span>
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 font-medium">{errorMessage}</p>
          </div>
        )}

        <div className="mb-6 p-4 bg-gray-50 rounded-lg space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Montant total:</span>
            <span className="font-bold text-gray-900">
              {parseFloat(reservation.montant_total).toFixed(2)} MAD
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Déjà payé:</span>
            <span className="font-semibold text-green-600">
              {parseFloat(reservation.montant_paye || 0).toFixed(2)} MAD
            </span>
          </div>
          <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
            <span className="text-gray-600 font-medium">Restant à payer:</span>
            <span className="font-bold text-orange-600">
              {parseFloat(reservation.montant_restant || 0).toFixed(2)} MAD
            </span>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {isConfirmMode ? 'Montant à payer (optionnel)' : 'Montant à encaisser *'}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
              MAD
            </span>
            <input
              type="number"
              step="0.01"
              className="w-full pl-16 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={amount}
              onChange={(e) => onAmountChange(e.target.value)}
              placeholder="0.00"
              min="0"
              max={reservation.montant_restant}
              disabled={isProcessing}
            />
          </div>
          
          {isConfirmMode && (
            <p className="mt-2 text-xs text-gray-500 flex items-start gap-1">
              <span>💡</span>
              <span>Laissez vide pour confirmer sans paiement</span>
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <button 
            onClick={onClose} 
            className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium disabled:opacity-50"
            disabled={isProcessing}
          >
            Annuler
          </button>
          <button 
            onClick={onSubmit} 
            className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium shadow-sm disabled:opacity-50"
            disabled={isProcessing}
          >
            {isProcessing ? (
              <span className="flex items-center justify-center gap-2">
                <Loader className="h-4 w-4 animate-spin" />
                Traitement...
              </span>
            ) : (
              isConfirmMode ? '✓ Confirmer' : '💳 Enregistrer'
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

PaymentModal.displayName = 'PaymentModal';

const ReservationTable = memo(({
  reservations = [],
  getStatusColor,
  onStatusChange,
  onAddReservation,
  onEditReservation,
  onDownloadFacture,
  loadingReservations = false,
  onPayment
}) => {
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isConfirmMode, setIsConfirmMode] = useState(false);

  const handleConfirmClick = (reservation) => {
    setSelectedReservation(reservation);
    setPaymentAmount('');
    setIsConfirmMode(true);
    setErrorMessage('');
    setPaymentModalOpen(true);
  };

  const handlePaymentClick = (reservation) => {
    setSelectedReservation(reservation);
    setPaymentAmount('');
    setIsConfirmMode(false);
    setErrorMessage('');
    setPaymentModalOpen(true);
  };

  const handleSubmitPayment = async () => {
    const montantSaisi = parseFloat(paymentAmount) || 0;

    if (montantSaisi > 0 && montantSaisi > selectedReservation.montant_restant) {
      setErrorMessage(`Le montant ne peut pas dépasser ${selectedReservation.montant_restant.toFixed(2)} MAD`);
      return;
    }

    if (!isConfirmMode && montantSaisi <= 0) {
      setErrorMessage('Veuillez saisir un montant valide');
      return;
    }

    setIsProcessing(true);
    setErrorMessage('');

    try {
      if (montantSaisi > 0) {
        await onPayment(selectedReservation.reservation_id, montantSaisi);
      }

      if (isConfirmMode && selectedReservation.statut === 'en_attente') {
        await onStatusChange(selectedReservation.reservation_id, 'confirmée');
      }

      handleCloseModal();
    } catch (error) {
      setErrorMessage('Erreur lors du traitement du paiement');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCloseModal = () => {
    setPaymentModalOpen(false);
    setSelectedReservation(null);
    setPaymentAmount('');
    setErrorMessage('');
    setIsConfirmMode(false);
  };

  const getStatusActions = (reservation) => {
    const { statut, montant_restant } = reservation;
    const canMakePayment = montant_restant > 0;

    switch (statut) {
      case 'en_attente':
        return (
          <>
            <button 
              onClick={() => handleConfirmClick(reservation)} 
              className="text-green-600 hover:text-green-800 transition-colors p-1 rounded hover:bg-green-50" 
              title="Confirmer la réservation"
            >
              <Check className="h-4 w-4" />
            </button>
            <button 
              onClick={() => onStatusChange(reservation.reservation_id, 'annulée')} 
              className="text-red-600 hover:text-red-800 transition-colors p-1 rounded hover:bg-red-50" 
              title="Annuler la réservation"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        );

      case 'confirmée':
        return (
          <>
            <button 
              onClick={() => onStatusChange(reservation.reservation_id, 'check-in')} 
              className="text-blue-600 hover:text-blue-800 transition-colors p-1 rounded hover:bg-blue-50" 
              title="Check-in"
            >
              <User className="h-4 w-4" />
            </button>
            
            {canMakePayment && (
              <button 
                onClick={() => handlePaymentClick(reservation)} 
                className="text-green-600 hover:text-green-800 transition-colors p-1 rounded hover:bg-green-50" 
                title="Enregistrer un paiement"
              >
                <CreditCard className="h-4 w-4" />
              </button>
            )}
          </>
        );

      case 'check-in':
        return (
          <>
            <button 
              onClick={() => onStatusChange(reservation.reservation_id, 'check-out')} 
              className="text-gray-600 hover:text-gray-800 transition-colors p-1 rounded hover:bg-gray-50" 
              title="Check-out"
            >
              <User className="h-4 w-4" />
            </button>
            
            {canMakePayment && (
              <button 
                onClick={() => handlePaymentClick(reservation)} 
                className="text-green-600 hover:text-green-800 transition-colors p-1 rounded hover:bg-green-50" 
                title="Enregistrer un paiement"
              >
                <CreditCard className="h-4 w-4" />
              </button>
            )}
          </>
        );

      default:
        return null;
    }
  };

  const getEditInfo = (statut) => {
    const editableStatuses = ['en_attente', 'confirmée', 'check-in'];
    return editableStatuses.includes(statut);
  };

  const getFactureButton = (reservation) => {
    const { statut, reservation_id } = reservation;

    if (['confirmée', 'check-in', 'check-out'].includes(statut)) {
      return (
        <button
          onClick={() => onDownloadFacture(reservation_id)}
          className="text-blue-600 hover:text-blue-800 flex items-center transition-colors p-1 rounded hover:bg-blue-50"
          title="Télécharger la facture"
        >
          <Download className="h-4 w-4" />
        </button>
      );
    }

    return <span className="text-gray-400 text-sm">-</span>;
  };

  const columns = [
    { header: 'Date de Creation' },
    { header: 'Référence' },
    { header: 'Client' },
    { header: 'Séjour' },
    { header: 'Chambre' },
    { header: 'Montants' },
    { header: 'Statut' },
    { header: 'Source' },
    { header: 'Facture' },
    { header: 'Actions' }
  ];

  const renderRow = (res) => (
    <tr key={res.reservation_id} className="hover:bg-gray-50 transition-colors">
      {/* Date de Creation */}
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="text-sm font-mono font-semibold text-gray-900">
          {res.created_at}
        </span>
      </td>
      {/* Référence */}
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="text-sm font-mono font-semibold text-gray-900">
          {res.reference || `#${res.reservation_id}`}
        </span>
      </td>

      {/* Client */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm">
          <div className="font-semibold text-gray-900">
            {res.client?.nom || '-'} {res.client?.prenom || ''}
          </div>
          <div className="text-gray-500 text-xs">
            {res.client?.email || '-'}
          </div>
        </div>
      </td>

      {/* Séjour */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm">
          <div className="text-gray-900">
            {new Date(res.date_debut).toLocaleDateString('fr-FR', { 
              day: '2-digit', 
              month: 'short' 
            })}
          </div>
          <div className="text-gray-500 text-xs">
            au {new Date(res.date_fin).toLocaleDateString('fr-FR', { 
              day: '2-digit', 
              month: 'short' 
            })}
          </div>
        </div>
      </td>

      {/* Chambre */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm">
          <div className="font-semibold text-gray-900">
            {res.chambre?.numero_chambre || '-'}
          </div>
          <div className="text-gray-500 text-xs">
            {res.chambre?.type_chambre?.nom || ''}
          </div>
        </div>
      </td>

      {/* Montants */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm space-y-1">
          <div className="flex items-center gap-2">
            <div className="font-bold text-gray-900">
              Total: <span className="text-blue-600">
                {parseFloat(res.montant_total).toFixed(2)} MAD
              </span>
            </div>
          </div>
          
          <div className="text-green-600 font-medium">
            Payé: {parseFloat(res.montant_paye || 0).toFixed(2)} MAD
          </div>
          
          <div className={`font-semibold ${
            res.montant_restant > 0 ? 'text-orange-600' : 'text-gray-400'
          }`}>
            Restant: {parseFloat(res.montant_restant || 0).toFixed(2)} MAD
          </div>
        </div>
      </td>

      {/* Statut */}
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(res.statut)}`}>
          {res.statut}
        </span>
      </td>

      {/* Source */}
      <td className="px-6 py-4 whitespace-nowrap">
        {(() => {
          const config = SOURCE_CONFIG[res.source];
          if (!config) {
            return (
              <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800 border">
                Inconnu
              </span>
            );
          }
          const Icon = config.icon;
          return (
            <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full border ${config.className}`}>
              <Icon className="h-3 w-3" />
              {config.label}
            </span>
          );
        })()}
      </td>

      {/* Facture */}
      <td className="px-6 py-4 whitespace-nowrap text-center">
        {getFactureButton(res)}
      </td>

      {/* Actions */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-2">
          {getStatusActions(res)}
          
          {getEditInfo(res.statut) ? (
            <button 
              onClick={() => onEditReservation(res)} 
              className="text-indigo-600 hover:text-indigo-800 transition-colors p-1 rounded hover:bg-indigo-50" 
              title="Modifier"
            >
              <Edit3 className="h-4 w-4" />
            </button>
          ) : (
            <div className="text-gray-300 cursor-not-allowed p-1">
              <Edit3 className="h-4 w-4 opacity-50" />
            </div>
          )}
        </div>
      </td>
    </tr>
  );

  return (
    <>
      <DataTable
        columns={columns}
        data={reservations}
        loading={loadingReservations}
        emptyMessage="Aucune réservation trouvée"
        emptyIcon={<Calendar className="h-16 w-16 text-gray-300 mx-auto" />}
        emptyAction={
          <button 
            onClick={onAddReservation}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
          >
            + Créer une réservation
          </button>
        }
        renderRow={renderRow}
      />

      <PaymentModal
        isOpen={paymentModalOpen}
        reservation={selectedReservation}
        amount={paymentAmount}
        onAmountChange={setPaymentAmount}
        onSubmit={handleSubmitPayment}
        onClose={handleCloseModal}
        isProcessing={isProcessing}
        errorMessage={errorMessage}
        isConfirmMode={isConfirmMode}
      />
    </>
  );
});

ReservationTable.displayName = 'ReservationTable';
export default ReservationTable;
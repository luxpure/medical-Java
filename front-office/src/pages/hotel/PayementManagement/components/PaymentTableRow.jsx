import React, { memo } from 'react';
import { 
  Download, 
  Loader, 
  CheckCircle, 
  Clock, 
  XCircle, 
  RotateCcw,
  CreditCard,
  DollarSign
} from 'lucide-react';
import DataTable from '../../../../components/common/UI/DataTable'; // Vérifiez le chemin

const PaymentTable = memo(({ 
  payments = [], 
  isLoading,
  onDownloadRecu,
  isDownloading,
  getStatutConfig,
  formatMontant,
  formatDate
}) => {

  // 🔥 Configuration des colonnes
  const columns = [
    { key: 'id', header: 'transaction_ref', icon: <DollarSign className="h-4 w-4" /> },
    { key: 'client', header: 'Client / Réservation' },
    { key: 'montant', header: 'Montant / Méthode' },
    { key: 'date', header: 'Date' },
    { key: 'statut', header: 'Statut' },
    { key: 'actions', header: 'Actions' }
  ];

  // 🔥 Fonction de rendu de ligne harmonisée
  const renderRow = (payment) => {
    const statutConfig = getStatutConfig(payment.statut);
    const isCurrentlyDownloading = isDownloading === payment.paiement_id;
    const canDownload = ['réussi', 'remboursé'].includes(payment.statut);

    // Mapping des icônes dynamiques
    const StatutIcon = {
      'CheckCircle': CheckCircle,
      'Clock': Clock,
      'XCircle': XCircle,
      'RotateCcw': RotateCcw,
    }[statutConfig.icon] || Clock;

    return (
      <tr key={payment.paiement_id} className="hover:bg-gray-50 transition-colors">
        
        {/* Référence paiment */}
        <td className="px-6 py-4 whitespace-nowrap">
          <span className="text-sm font-mono font-semibold text-gray-900">
            {payment.transaction_ref}
          </span>
        </td>

        {/* Client & Réservation */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm">
            <div className="font-semibold text-gray-900">
              {payment.facture?.reservation?.client?.nom_complet || 'Client Inconnu'}
            </div>
            <div className="text-gray-500 text-xs">
              Res: <span className="font-medium text-blue-600">{payment.facture?.reservation?.reference || '—'}</span>
            </div>
          </div>
        </td>

        {/* Montant & Méthode */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm">
            <div className="font-bold text-gray-900">
              {formatMontant(payment.montant)}
            </div>
            <div className="text-gray-500 text-xs flex items-center gap-1 capitalize">
              <CreditCard className="h-3 w-3" />
              {payment.methode}
            </div>
          </div>
        </td>

        {/* Date */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm text-gray-600">
            {formatDate(payment.date_paiement)}
          </div>
        </td>

        {/* Statut - Badge Style */}
        <td className="px-6 py-4 whitespace-nowrap">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statutConfig.class}`}>
            <StatutIcon className="h-3.5 w-3.5" />
            {statutConfig.label}
          </span>
        </td>

        {/* Actions */}
        <td className="px-6 py-4 whitespace-nowrap text-center">
          <button
            onClick={() => onDownloadRecu(payment)}
            disabled={!canDownload || isCurrentlyDownloading}
            className={`p-2 rounded-lg transition-all duration-200 ${
              canDownload
                ? 'text-blue-600 hover:bg-blue-50 hover:scale-110 border border-transparent hover:border-blue-100'
                : 'text-gray-300 cursor-not-allowed'
            }`}
            title={canDownload ? 'Télécharger le reçu' : 'Reçu non disponible'}
          >
            {isCurrentlyDownloading ? (
              <Loader className="h-5 w-5 animate-spin" />
            ) : (
              <Download className="h-5 w-5" />
            )}
          </button>
        </td>
      </tr>
    );
  };

  return (
    <DataTable
      columns={columns}
      data={payments}
      loading={isLoading}
      renderRow={renderRow}
      emptyMessage="Aucun paiement trouvé pour vos critères."
      emptyIcon={<DollarSign className="h-16 w-16 text-gray-200" />}
      className="shadow-sm border border-gray-100 rounded-2xl"
    />
  );
});

PaymentTable.displayName = 'PaymentTable';

export default PaymentTable;
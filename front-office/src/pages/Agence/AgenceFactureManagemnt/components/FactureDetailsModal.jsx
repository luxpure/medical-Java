import React from 'react';
import { 
  X, 
  Calendar, 
  User, 
  CreditCard, 
  FileText,
  DollarSign,
  Home,
  Download,
  CheckCircle,
  XCircle
} from 'lucide-react';

/**
 * Modal pour afficher les détails d'une facture
 */
const FactureDetailsModal = ({ facture, isOpen, onClose, onDownloadPDF }) => {
  if (!isOpen || !facture) return null;

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatMontant = (montant) => {
    return `${parseFloat(montant || 0).toLocaleString('fr-MA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })} MAD`;
  };

  const getStatutInfo = (statut) => {
    const info = {
      payée: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', label: 'Payée' },
      impayée: { icon: XCircle, color: 'text-orange-600', bg: 'bg-orange-50', label: 'Impayée' },
      annulée: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'Annulée' },
    };
    return info[statut] || info.impayée;
  };

  const statutInfo = getStatutInfo(facture.statut);
  const StatutIcon = statutInfo.icon;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {facture.numero_facture}
                </h2>
                <p className="text-sm text-gray-500">
                  Détails de la facture
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Statut et Nature */}
            <div className="flex flex-wrap gap-4">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${statutInfo.bg}`}>
                <StatutIcon className={`w-5 h-5 ${statutInfo.color}`} />
                <span className={`font-medium ${statutInfo.color}`}>
                  {statutInfo.label}
                </span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
                <span className="text-gray-700 font-medium">
                  Nature: {facture.nature === 'finale' ? 'Finale' : 'Provisoire'}
                </span>
              </div>
            </div>

            {/* Informations générales */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Date de facture */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 text-gray-600 mb-2">
                  <Calendar className="w-5 h-5" />
                  <span className="text-sm font-medium">Date de facture</span>
                </div>
                <p className="text-gray-900 font-semibold">
                  {formatDate(facture.date_facture)}
                </p>
              </div>

              {/* Référence réservation */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 text-gray-600 mb-2">
                  <FileText className="w-5 h-5" />
                  <span className="text-sm font-medium">Référence réservation</span>
                </div>
                <p className="text-gray-900 font-semibold">
                  {facture.reservation?.reference || '-'}
                </p>
              </div>
            </div>

            {/* Informations client et chambre */}
            {facture.reservation && (
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Détails de la réservation
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Client */}
                  {facture.reservation.client && (
                    <div>
                      <div className="flex items-center gap-2 text-gray-600 mb-3">
                        <User className="w-5 h-5" />
                        <span className="text-sm font-medium">Client</span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-gray-900 font-semibold">
                          {facture.reservation.client.nom} {facture.reservation.client.prenom}
                        </p>
                        <p className="text-sm text-gray-600">
                          {facture.reservation.client.email}
                        </p>
                        <p className="text-sm text-gray-600">
                          {facture.reservation.client.telephone}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Chambre */}
                  {facture.reservation.chambre && (
                    <div>
                      <div className="flex items-center gap-2 text-gray-600 mb-3">
                        <Home className="w-5 h-5" />
                        <span className="text-sm font-medium">Chambre</span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-gray-900 font-semibold">
                          Chambre {facture.reservation.chambre.numero_chambre}
                        </p>
                        <p className="text-sm text-gray-600">
                          Type: {facture.reservation.chambre.type_chambre.nom}
                        </p>
                        <p className="text-sm text-gray-600">
                          Du {new Date(facture.reservation.date_debut).toLocaleDateString('fr-FR')} au{' '}
                          {new Date(facture.reservation.date_fin).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Montants */}
            <div className="border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Détails des montants
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Montant HT</span>
                  <span className="text-gray-900 font-medium">
                    {formatMontant(facture.montant_ht)}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">TVA</span>
                  <span className="text-gray-900 font-medium">
                    {formatMontant(facture.montant_tva)}
                  </span>
                </div>

                {facture.montant_taxe_sejour > 0 && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600">Taxe de séjour</span>
                    <span className="text-gray-900 font-medium">
                      {formatMontant(facture.montant_taxe_sejour)}
                    </span>
                  </div>
                )}

                {facture.montant_frais_service > 0 && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600">services supplémentaire </span>
                    <span className="text-gray-900 font-medium">
                      {formatMontant(facture.montant_frais_service)}
                    </span>
                  </div>
                )}

                {facture.montant_commission_agence > 0 && (
                  <div className="flex justify-between items-center py-2 bg-blue-50 px-3 rounded">
                    <span className="text-blue-900 font-medium">Commission agence</span>
                    <span className="text-blue-900 font-semibold">
                      {formatMontant(facture.montant_commission_agence)}
                    </span>
                  </div>
                )}
                
                <div className="border-t border-gray-200 pt-3 mt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">
                      Montant Total
                    </span>
                    <span className="text-2xl font-bold text-blue-600">
                      {formatMontant(facture.montant_total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            {facture.notes && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">Notes</h4>
                <p className="text-sm text-gray-700">{facture.notes}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between rounded-b-2xl">
            <button
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium"
            >
              Fermer
            </button>
            
            {facture.pdf_path && (
              <button
                onClick={() => onDownloadPDF(facture.facture_id, facture.numero_facture)}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                <Download className="w-5 h-5" />
                Télécharger le PDF
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FactureDetailsModal;

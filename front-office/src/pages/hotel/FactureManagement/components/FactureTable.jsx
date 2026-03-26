import React, { memo } from 'react';
import { FileText, CheckCircle, XCircle, AlertTriangle, Download, CreditCard, Loader } from "lucide-react";
import DataTable from '../../../../components/common/UI/DataTable';

const FactureTable = memo(({ 
  factures = [], 
  isLoading, 
  isError, 
  onDownload, 
  onPay, 
  isDownloading 
}) => {
  
  const getStatusInfo = (statut) => {
    const statusMap = {
      "payée": { bgColor: "bg-green-100", textColor: "text-green-800", icon: <CheckCircle className="h-4 w-4 mr-1" />, text: "Payée" },
      "partiellement_payée": { bgColor: "bg-yellow-100", textColor: "text-yellow-800", icon: <AlertTriangle className="h-4 w-4 mr-1" />, text: "Partiellement payée" },
      "impayée": { bgColor: "bg-orange-100", textColor: "text-orange-800", icon: <XCircle className="h-4 w-4 mr-1" />, text: "Impayée" },
      "annulée": { bgColor: "bg-red-100", textColor: "text-red-800", icon: <XCircle className="h-4 w-4 mr-1" />, text: "Annulée" }
    };
    return statusMap[statut] || { bgColor: "bg-gray-100", textColor: "text-gray-800", icon: <AlertTriangle className="h-4 w-4 mr-1" />, text: "Inconnu" };
  };

  const columns = [
    { header: 'N° Facture' },
    { header: 'Client' },
    { header: 'Montant Total' },
    { header: 'Montant Payé' },
    { header: 'Statut' },
    { header: 'Date' },
    { header: 'Actions' }
  ];

  const renderRow = (facture) => {
  const statusInfo = getStatusInfo(facture.statut);
  const montantRestant = (facture.montant_total || 0) - (facture.montant_paye || 0);
    return (
      <tr key={facture.facture_id} className="hover:bg-gray-50 transition-colors">
        {/* N° Facture - Style Mono comme la référence */}
        <td className="px-6 py-4 whitespace-nowrap">
          <span className="text-sm font-mono font-semibold text-gray-900">
            {facture.numero_facture}
          </span>
        </td>

        {/* Client - Nom en gras et email en petit (si dispo) */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm">
            <div className="font-semibold text-gray-900">
              {facture.client || "Client Inconnu"}
            </div>
            <div className="text-gray-500 text-xs italic">
              Email: {facture.email_client || '---'}
            </div>
          </div>
        </td>

        {/* Montants - Présentation détaillée comme dans Réservations */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm space-y-1">
            <div className="flex items-center gap-2">
              <div className="font-semibold text-gray-900">
                  {parseFloat(facture.montant_total || 0).toFixed(2)} MAD
              </div>
            </div>
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm space-y-1">
            <div className="flex items-center gap-2">
              <div className="font-semibold text-gray-900">
                 {parseFloat(facture.montant_paye || 0).toFixed(2)} MAD
              </div>
            </div>
          </div>
        </td>

        {/* Statut - Badge arrondi */}
        <td className="px-6 py-4 whitespace-nowrap">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${statusInfo.bgColor} ${statusInfo.textColor}`}>
            {statusInfo.icon}
            {statusInfo.text}
          </span>
        </td>

        {/* Date - Formatée avec heure ou sous-texte */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm">
            <div className="text-gray-900 font-medium">
              {new Date(facture.date_facture).toLocaleDateString("fr-FR", { 
                day: '2-digit', 
                month: 'short', 
                year: 'numeric' 
              })}
            </div>
            <div className="text-gray-500 text-xs">
              Émise à {new Date(facture.date_facture).toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </td>

        {/* Actions - Boutons stylisés */}
        <td className="px-6 py-4 whitespace-nowrap text-right">
          <div className="flex items-center justify-end gap-2">
            {/* Télécharger */}
            <button
              onClick={() => onDownload(facture)}
              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors border border-transparent hover:border-blue-200"
              title="Télécharger PDF"
            >
              {isDownloading === facture.facture_id ? (
                <Loader className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
            </button>

            {/* Payer */}
            {facture.statut !== "payée" && facture.statut !== "annulée" && (
              <button
                onClick={() => onPay(facture)}
                className="p-1.5 text-green-600 hover:bg-green-50 rounded-md transition-colors border border-transparent hover:border-green-200"
                title="Enregistrer un paiement"
              >
                <CreditCard className="h-4 w-4" />
              </button>
            )}
          </div>
        </td>
      </tr>
    );
  };

  return (
    <DataTable
      columns={columns}
      data={factures}
      loading={isLoading}
      emptyMessage={isError ? "Erreur lors du chargement" : "Aucune facture trouvée"}
      emptyIcon={<FileText className="h-16 w-16 text-gray-300" />}
      renderRow={renderRow}
      className="shadow-sm border border-gray-100 rounded-xl"
    />
  );
});

export default FactureTable;
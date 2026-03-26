import React, { memo } from 'react';
import { User, Mail, Phone, MapPin, CreditCard, Eye, Loader } from 'lucide-react';
import DataTable from '../../../../components/common/UI/DataTable';

const ClientsTable = memo(({ clients = [], loading, onClientClick, isLoadingDetails }) => {
  
  // Configuration des colonnes
  const columns = [
    { key: 'client', header: 'Client', icon: <User className="h-4 w-4" /> },
    { key: 'contact', header: 'Contact' },
    { key: 'localisation', header: 'Localisation' },
    { key: 'reservations', header: 'Activité', className: 'text-center' },
    { key: 'depenses', header: 'Fidélité' },
    { key: 'actions', header: 'Actions', className: 'text-right' }
  ];

  // Rendu de chaque ligne
  const renderRow = (client) => {
    const lastRes = client.reservations?.[0];

    return (
      <tr key={client.client_id} className="hover:bg-gray-50 transition-colors group">
        {/* Infos Client - Avatar & CNI */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm">
              {client.prenom[0]}{client.nom[0]}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 truncate">
                {client.prenom} {client.nom}
              </p>
              {client.cni && (
                <p className="text-[10px] font-mono font-medium text-gray-400 tracking-wider uppercase">
                  CNI: {client.cni}
                </p>
              )}
            </div>
          </div>
        </td>

        {/* Contact - Email cliquable et Tel */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm">
            <div className="flex items-center text-blue-600 hover:text-blue-800 transition-colors">
              <Mail className="w-3.5 h-3.5 mr-1.5 opacity-70" />
              <a href={`mailto:${client.email}`} className="hover:underline truncate max-w-[150px]">
                {client.email}
              </a>
            </div>
            <div className="flex items-center text-gray-500 text-xs mt-1">
              <Phone className="w-3.5 h-3.5 mr-1.5 opacity-70" />
              {client.telephone}
            </div>
          </div>
        </td>

        {/* Localisation */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
            <div className="text-sm">
              <div className="text-gray-900 font-medium">{client.ville}</div>
              <div className="text-gray-500 text-xs">{client.pays}</div>
            </div>
          </div>
        </td>

        {/* Réservations - Badge Style */}
        <td className="px-6 py-4 whitespace-nowrap text-center">
          <div className="inline-flex flex-col items-center">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
              client.nb_reservations > 0 
                ? 'bg-green-50 text-green-700 border-green-100' 
                : 'bg-gray-50 text-gray-400 border-gray-100'
            }`}>
              {client.nb_reservations || 0} rés.
            </span>
          </div>
        </td>

        {/* Dépenses & Dernière visite */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm">
            <div className="font-bold text-gray-900 flex items-center gap-1">
              {client.total_depense?.toLocaleString()} <span className="text-[10px] text-gray-500">DH</span>
            </div>
            {lastRes && (
              <div className="text-[10px] text-gray-400 italic mt-0.5">
                Dernière: {new Date(lastRes.date_debut).toLocaleDateString('fr-FR')}
              </div>
            )}
          </div>
        </td>

        {/* Actions - Bouton uniforme */}
        <td className="px-6 py-4 whitespace-nowrap text-right">
          <button
            onClick={() => onClientClick(client.client_id)}
            disabled={isLoadingDetails}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              isLoadingDetails 
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white hover:shadow-md'
            }`}
          >
            {isLoadingDetails ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Eye className="w-4 h-4" />
                <span>Détails</span>
              </>
            )}
          </button>
        </td>
      </tr>
    );
  };

  return (
    <DataTable
      columns={columns}
      data={clients}
      loading={loading}
      renderRow={renderRow}
      emptyMessage="Aucun client trouvé dans la base de données."
      emptyIcon={<User className="h-16 w-16 text-gray-200" />}
      className="shadow-sm border border-gray-100 rounded-2xl"
    />
  );
});

ClientsTable.displayName = 'ClientsTable';
export default ClientsTable;
import React, { memo } from 'react';
import { Mail, Check, Eye, CheckCircle, Loader } from 'lucide-react';
import DataTable from '../../../../components/common/UI/DataTable';

const MessagesTable = memo(({
  messages = [],
  loading,
  selectedIds,
  allSelected,
  onSelectAll,
  onSelectMessage,
  onMessageClick,
  onMarkAsRead,
  getStatusColor,
  getTypeDemandeLabel,
  formatDate
}) => {

  // 1. Configuration des colonnes
  // Note: On laisse le header de la checkbox personnalisé pour gérer le "Select All"
  const columns = [
    { 
      header: (
        <div className="flex items-center justify-center">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={onSelectAll}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer transition-transform hover:scale-110"
          />
        </div>
      ) 
    },
    { header: 'Expéditeur' },
    { header: 'Type', className: 'hidden md:table-cell' },
    { header: 'Statut', className: 'hidden lg:table-cell' },
    { header: 'Date', className: 'hidden xl:table-cell' },
    { header: 'Actions', className: 'text-right' }
  ];

  // 2. Rendu d'une ligne (MessageRow)
  const renderRow = (message) => {
    const isUnread = message.statut === 'nouveau';
    const isSelected = selectedIds.includes(message.id);

    return (
      <tr 
        key={message.id}
        className={`group transition-all duration-150 border-l-4 ${
          isUnread ? 'bg-blue-50/40 border-l-blue-500' : 'bg-white border-l-transparent'
        } ${isSelected ? 'bg-blue-100/40' : 'hover:bg-gray-50'}`}
      >
        {/* Checkbox */}
        <td className="px-6 py-4 w-12 text-center">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onSelectMessage(message.id)}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
          />
        </td>

        {/* Expéditeur & Sujet */}
        <td className="px-6 py-4 cursor-pointer" onClick={() => onMessageClick(message)}>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className={`text-sm truncate ${isUnread ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                {message.nom}
              </span>
              {message.est_repondu && (
                <CheckCircle className="h-3.5 w-3.5 text-green-500" title="Répondu" />
              )}
            </div>
            <div className="text-xs text-gray-500 truncate">{message.email}</div>
            <div className={`text-sm mt-1 truncate ${isUnread ? 'text-gray-900 font-medium' : 'text-gray-600'}`}>
              {message.sujet}
            </div>
          </div>
        </td>

        {/* Type de demande */}
        <td className="px-6 py-4 hidden md:table-cell">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100">
            {getTypeDemandeLabel(message.type_demande)}
          </span>
        </td>

        {/* Statut */}
        <td className="px-6 py-4 hidden lg:table-cell">
          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(message.statut)}`}>
            {message.statut === 'nouveau' ? 'Nouveau' : message.statut.replace('_', ' ')}
          </span>
        </td>

        {/* Date */}
        <td className="px-6 py-4 hidden xl:table-cell whitespace-nowrap">
          <div className="text-xs text-gray-500 font-mono">
            {formatDate(message.created_at)}
          </div>
        </td>

        {/* Actions */}
        <td className="px-6 py-4 text-right">
          <div className="flex items-center justify-end gap-1">
            {isUnread && (
              <button
                onClick={(e) => { e.stopPropagation(); onMarkAsRead(message.id); }}
                className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                title="Marquer comme lu"
              >
                <Check className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={() => onMessageClick(message)}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
              title="Lire le message"
            >
              <Eye className="h-4 w-4" />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <DataTable
      columns={columns}
      data={messages}
      loading={loading}
      renderRow={renderRow}
      emptyMessage="Votre boîte de réception est vide"
      emptyIcon={<Mail className="h-16 w-16 text-gray-200 mx-auto" />}
      className="shadow-sm border border-gray-100 rounded-2xl overflow-hidden"
    />
  );
});

MessagesTable.displayName = 'MessagesTable';

export default MessagesTable;
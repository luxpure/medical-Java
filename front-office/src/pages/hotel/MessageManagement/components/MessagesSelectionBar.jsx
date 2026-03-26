import { Check, X, Trash2 } from 'lucide-react';

/**
 * 📌 Barre d'actions pour la sélection multiple
 */
const MessagesSelectionBar = ({
  selectedCount,
  hasUnreadSelected,
  onMarkAsRead,
  onClearSelection
}) => {
  if (selectedCount === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in shadow-lg">
      {/* Informations sélection */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-600 rounded-lg">
          <Check className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-blue-900 text-lg">
            {selectedCount} message{selectedCount > 1 ? 's' : ''} sélectionné{selectedCount > 1 ? 's' : ''}
          </p>
          <p className="text-sm text-blue-700">
            Effectuez une action groupée sur ces messages
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 w-full sm:w-auto">
        {hasUnreadSelected && (
          <button
            onClick={onMarkAsRead}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-bold transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
          >
            <Check className="h-5 w-5" />
            <span>Marquer comme lu</span>
          </button>
        )}
        
        <button
          onClick={onClearSelection}
          className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-gray-100 text-gray-700 rounded-xl font-semibold transition-all duration-300 shadow border-2 border-gray-200 hover:border-gray-300"
        >
          <X className="h-5 w-5" />
          <span>Annuler</span>
        </button>
      </div>
    </div>
  );
};

MessagesSelectionBar.displayName = 'MessagesSelectionBar';

export default MessagesSelectionBar;
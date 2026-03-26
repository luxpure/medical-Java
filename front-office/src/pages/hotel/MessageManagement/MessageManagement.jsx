import { useState } from 'react';
import { AlertCircle, CheckCircle,MessageSquare,Download} from 'lucide-react';
import { useMessageManagement } from './hooks/useMessageManagement';

// Composants séparés
import PageHeader from '../../../components/Layout/PageHeader';
import MessagesStats from './components/MessagesStats';
import MessagesSearchBar from './components/MessagesSearchBar';
import MessagesSelectionBar from './components/MessagesSelectionBar';
import MessagesTable from './components/MessagesTable';
import Pagination from '../../../components/common/UI/Pagination';
import MessageDetailsModal from './components/MessageDetailsModal';

/**
 * 📨 Composant principal de gestion des messages
 * 
 * Architecture modulaire avec séparation des composants :
 * - Header : Titre et bouton export
 * - Stats : Cartes de statistiques
 * - SearchBar : Recherche et filtres
 * - SelectionBar : Actions de sélection multiple
 * - Table : Liste des messages
 * - Pagination : Navigation entre les pages
 * - Modal : Détails et réponse aux messages
 */
const MessageManagement = () => {
  // ==================== HOOK DE GESTION ====================
  const {
    messages,
    stats,
    selectedMessage,
    pagination,
    filters,
    loading,
    statsLoading,
    error,
    success,
    selectedIds,
    selectedCount,
    allSelected,
    hasUnreadSelected,
    fetchMessageDetails,
    markAsRead,
    markMultipleAsRead,
    updateStatus,
    repondreMessage,
    deleteMessage,
    exportToCSV,
    updateFilters,
    resetFilters,
    changePage,
    toggleSelectMessage,
    toggleSelectAll,
    clearSelection,
    setSelectedMessage,
    isReplying
  } = useMessageManagement();
  // ==================== ÉTATS LOCAUX ====================
  const [showDetails, setShowDetails] = useState(false);

  // ==================== HANDLERS ====================
  /**
   * Ouvrir le modal de détails d'un message
   */
  const handleMessageClick = async (message) => {
    await fetchMessageDetails(message.id);
    setShowDetails(true);
  };

  /**
   * Fermer le modal de détails
   */
  const handleCloseDetails = () => {
    setShowDetails(false);
    setSelectedMessage(null);
  };

  /**
   * Gérer le changement de recherche
   */
  const handleSearchChange = (searchValue) => {
    updateFilters({ search: searchValue });
  };

  /**
   * Gérer le changement de filtre
   */
  const handleFilterChange = (key, value) => {
    updateFilters({ [key]: value });
  };

  /**
   * Gérer le changement de statut
   */
  const handleStatusChange = async (messageId, newStatus) => {
    await updateStatus(messageId, newStatus);
  };

  /**
   * Gérer la suppression d'un message
   */
  const handleDeleteMessage = async (messageId) => {
    if (window.confirm('Êtes-vous sûr de vouloir archiver ce message ?')) {
      await deleteMessage(messageId);
      handleCloseDetails();
    }
  };

  /**
   * Marquer les messages sélectionnés comme lus
   */
  const handleMarkSelectedAsRead = async () => {
    await markMultipleAsRead(selectedIds);
  };

  // ==================== UTILITAIRES ====================

  /**
   * Obtenir la couleur du statut
   */
  const getStatusColor = (statut) => {
    const colors = {
      'non_lu': 'bg-blue-100 text-blue-700 border-blue-200',
      'lu': 'bg-gray-100 text-gray-700 border-gray-200',
      'traite': 'bg-green-100 text-green-700 border-green-200',
      'archive': 'bg-red-100 text-red-700 border-red-200'
    };
    return colors[statut] || 'bg-gray-100 text-gray-700';
  };

  /**
   * Obtenir le label du type de demande
   */
  const getTypeDemandeLabel = (type) => {
    const labels = {
      'information': 'Information',
      'reservation': 'Réservation',
      'modification': 'Modification',
      'annulation': 'Annulation',
      'reclamation': 'Réclamation',
      'autre': 'Autre'
    };
    return labels[type] || type;
  };

  /**
   * Formater une date
   */
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // ==================== RENDER ====================

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 p-4 sm:p-6">
      {/* Conteneur principal */}
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <PageHeader
          title="Messages & Contacts"
          subtitle="Gérez tous les messages reçus de vos clients en temps réel"
          icon={<MessageSquare className="h-8 w-8 text-red-600"/>}
          action={{
            label: "Exporter CSV",
            icon: <Download className="h-5 w-5" />,
            onClick: exportToCSV
          }}
          className="mb-8"
        />

        {/* Statistiques */}
        <MessagesStats stats={stats} loading={statsLoading} />

        {/* Notifications */}
        <MessagesNotifications error={error} success={success} />

        {/* Barre de recherche et filtres */}
        <MessagesSearchBar
          filters={filters}
          onSearchChange={handleSearchChange}
          onFilterChange={handleFilterChange}
          onResetFilters={resetFilters}
        />

        {/* Barre de sélection multiple */}
        <MessagesSelectionBar
          selectedCount={selectedCount}
          hasUnreadSelected={hasUnreadSelected}
          onMarkAsRead={handleMarkSelectedAsRead}
          onClearSelection={clearSelection}
        />

        {/* Tableau des messages */}
        <MessagesTable
          messages={messages}
          loading={loading}
          selectedIds={selectedIds}
          allSelected={allSelected}
          onSelectAll={toggleSelectAll}
          onSelectMessage={toggleSelectMessage}
          onMessageClick={handleMessageClick}
          onMarkAsRead={markAsRead}
          getStatusColor={getStatusColor}
          getTypeDemandeLabel={getTypeDemandeLabel}
          formatDate={formatDate}
        />

        {/* Pagination */}
        {pagination && pagination.last_page > 1 && (
        <Pagination
            currentPage={pagination.current_page}
            totalPages={pagination.last_page}
            onPageChange={changePage}
            totalItems={pagination.total}
            itemsPerPage={pagination.per_page || 10}
        />
        )}
      </div>

      {/* Modal de détails */}
      {showDetails && selectedMessage && (
        <MessageDetailsModal
          message={selectedMessage}
          onClose={handleCloseDetails}
          onStatusChange={handleStatusChange}
          onDelete={handleDeleteMessage}
          onRepondreMessage={repondreMessage}
          isReplying={isReplying}
          getStatusColor={getStatusColor}
          getTypeDemandeLabel={getTypeDemandeLabel}
          formatDate={formatDate}
        />
      )}
    </div>
  );
};

/**
 * 🔔 Composant de notifications (erreurs et succès)
 */
const MessagesNotifications = ({ error, success }) => {
  if (!error && !success) {
    return null;
  }

  return (
    <>
      {/* Notification d'erreur */}
      {error && (
        <div className="mb-6 bg-red-50 border-2 border-red-200 text-red-800 px-6 py-4 rounded-2xl flex items-center gap-3 animate-fade-in shadow-lg">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-bold">Erreur</p>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Notification de succès */}
      {success && (
        <div className="mb-6 bg-green-50 border-2 border-green-200 text-green-800 px-6 py-4 rounded-2xl flex items-center gap-3 animate-fade-in shadow-lg">
          <CheckCircle className="h-5 w-5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-bold">Succès</p>
            <p className="text-sm">{success}</p>
          </div>
        </div>
      )}
    </>
  );
};

// Display names
MessageManagement.displayName = 'MessageManagement';
MessagesNotifications.displayName = 'MessagesNotifications';

export default MessageManagement;
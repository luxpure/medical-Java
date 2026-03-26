import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Mail, Calendar, User, Phone, X, Eye, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useRealtimeMessages } from '../hooks/useRealtimeMessages';
import { useAuth } from '../../../../hooks/useAuth';
import { MessagesHotelAPI } from '../../../../api/hotel/Messages.api';

/**
 * 📨 Composant MessageBell - Affiche les messages en temps réel
 */
const MessageBell = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Hook temps réel
  const {
    unreadCount,
    newMessage,
    recentMessages,
    isConnected,
    resetUnreadCount
  } = useRealtimeMessages(user?.idHotel);
  // États locaux
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef(null);

  // ==================== HANDLERS ====================

  /**
   * Basculer l'ouverture du dropdown
   */
  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  /**
   * Fermer le dropdown en cliquant à l'extérieur
   */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  /**
   * Voir tous les messages
   */
  const handleViewAll = () => {
    resetUnreadCount();
    setIsOpen(false);
    navigate('/hotel/messages');
  };

  /**
   * Marquer un message comme lu
   */
  const handleMarkAsRead = async (messageId, event) => {
    event.stopPropagation();
    setIsLoading(true);

    try {
      await MessagesHotelAPI.markAsRead(messageId);
      // Le message sera retiré de la liste au prochain rafraîchissement
    } catch (error) {
      console.error('Erreur marquage message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Ouvrir les détails d'un message
   */
  const handleMessageClick = (messageId) => {
    resetUnreadCount();
    setIsOpen(false);
    navigate(`/hotel/messages?view=${messageId}`);
  };

  // ==================== UTILITAIRES ====================

  const getTypeDemandeIcon = (type) => {
    const icons = {
      'reservation': <Calendar className="h-4 w-4" />,
      'information': <Mail className="h-4 w-4" />,
      'modification': <Calendar className="h-4 w-4" />,
      'annulation': <X className="h-4 w-4" />,
      'reclamation': <MessageSquare className="h-4 w-4" />,
      'autre': <MessageSquare className="h-4 w-4" />
    };
    return icons[type] || <MessageSquare className="h-4 w-4" />;
  };

  const getTypeDemandeColor = (type) => {
    const colors = {
      'reservation': 'text-blue-600 bg-blue-50',
      'information': 'text-gray-600 bg-gray-50',
      'modification': 'text-orange-600 bg-orange-50',
      'annulation': 'text-red-600 bg-red-50',
      'reclamation': 'text-purple-600 bg-purple-50',
      'autre': 'text-gray-600 bg-gray-50'
    };
    return colors[type] || 'text-gray-600 bg-gray-50';
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    if (diffDays < 7) return `Il y a ${diffDays}j`;
    return date.toLocaleDateString('fr-FR');
  };

  // ==================== RENDER ====================

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bouton Bell */}
      <button
        onClick={toggleDropdown}
        className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 group"
        aria-label="Messages"
      >
        <MessageSquare className="h-5 w-5 text-gray-600 group-hover:text-blue-600 transition-colors" />
        
        {/* Badge de compteur */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse shadow-lg">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}

        {/* Indicateur de connexion */}
        {isConnected && (
          <span className="absolute bottom-1 right-1 w-2 h-2 bg-green-500 rounded-full border border-white"></span>
        )}

        {/* Tooltip */}
        <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-50">
          Messages {unreadCount > 0 ? `(${unreadCount})` : ''}
        </span>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 animate-fade-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-white" />
                <h3 className="text-white font-bold text-lg">Messages</h3>
              </div>
              {unreadCount > 0 && (
                <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {unreadCount} nouveaux
                </span>
              )}
            </div>
          </div>

          {/* Liste des messages */}
          <div className="max-h-[400px] overflow-y-auto">
            {recentMessages.length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">Aucun nouveau message</p>
                <p className="text-gray-400 text-sm mt-1">
                  Les messages apparaîtront ici en temps réel
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentMessages.map((message) => (
                  <div
                    key={message.id}
                    onClick={() => handleMessageClick(message.id)}
                    className="p-4 hover:bg-gray-50 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start gap-3">
                      {/* Icône type */}
                      <div className={`p-2 rounded-lg ${getTypeDemandeColor(message.type_demande)}`}>
                        {getTypeDemandeIcon(message.type_demande)}
                      </div>

                      {/* Contenu */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <p className="font-semibold text-gray-900 truncate">
                            {message.nom}
                          </p>
                          <span className="text-xs text-gray-500 whitespace-nowrap">
                            {formatTimeAgo(message.created_at)}
                          </span>
                        </div>

                        <p className="text-sm text-gray-600 line-clamp-1 mb-2">
                          {message.sujet}
                        </p>

                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Mail className="h-3 w-3" />
                          <span className="truncate">{message.email}</span>
                        </div>

                        {message.telephone && (
                          <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                            <Phone className="h-3 w-3" />
                            <span>{message.telephone}</span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <button
                        onClick={(e) => handleMarkAsRead(message.id, e)}
                        disabled={isLoading}
                        className="opacity-0 group-hover:opacity-100 p-2 hover:bg-blue-100 rounded-lg transition-all"
                        title="Marquer comme lu"
                      >
                        <Check className="h-4 w-4 text-blue-600" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
            <button
              onClick={handleViewAll}
              className="w-full py-2 px-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
            >
              <Eye className="h-4 w-4" />
              Voir tous les messages
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageBell;
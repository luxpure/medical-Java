import { useEffect, useState, useCallback, useRef } from 'react';
import { initEcho } from '../../../../utils/echo-config';
import { notificationsApi } from '../../../../api/auth/notification.api';

/**
 * 🎣 Hook personnalisé pour gérer les notifications en temps réel
 * Suit la même logique que useRealtimeMessages
 * 
 * @param {number} userId - ID de l'utilisateur
 * @param {number} hotelId - ID de l'hôtel (optionnel)
 * @returns {Object} État et fonctions pour gérer les notifications temps réel
 */
export const useRealtimeNotifications = (userId, hotelId = null) => {
  // ==================== ÉTATS ====================
  const [unreadCount, setUnreadCount] = useState(0);
  const [newNotification, setNewNotification] = useState(null);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // ==================== REFS ====================
  const echoRef = useRef(null);
  const userChannelRef = useRef(null);
  const hotelChannelRef = useRef(null);
  const audioRef = useRef(null);

  // ==================== CALLBACKS ====================

  /**
   * Charger les notifications depuis l'API
   */
  const loadNotifications = useCallback(async () => {
    if (!userId) return;

    try {
      setIsLoading(true);
      const response = await notificationsApi.getNotifications();
      const apiNotifications = response.data || [];
      
      setRecentNotifications(apiNotifications.slice(0, 10));
      
      // Calculer le nombre de non lues
      const unread = apiNotifications.filter(n => !n.is_read && n.status !== 'read').length;
      setUnreadCount(unread);
    } catch (error) {
      console.error('❌ Erreur chargement notifications:', error);
      setError('Erreur de chargement des notifications');
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  /**
   * Réinitialiser le compteur de notifications non lues
   */
  const resetUnreadCount = useCallback(() => {
    setUnreadCount(0);
  }, []);

  /**
   * Jouer un son de notification
   */
  const playNotificationSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.play().catch(err => {
        console.warn('⚠️ Impossible de jouer le son:', err);
      });
    }
  }, []);

  /**
   * Afficher une notification navigateur
   */
  const showBrowserNotification = useCallback((notification) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.titre || 'Nouvelle notification', {
        body: notification.message || '',
        icon: '/logo.png',
        badge: '/logo-small.png',
        tag: `notification-${notification.notification_id || Date.now()}`,
        requireInteraction: false,
        silent: false
      });
    }
  }, []);

  /**
   * Demander la permission pour les notifications
   */
  const requestNotificationPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }, []);

  /**
   * Marquer une notification comme lue (optimistic update)
   */
  const markAsRead = useCallback(async (notificationId) => {
    // Mise à jour optimiste
    setRecentNotifications(prev => 
      prev.map(n => 
        n.notification_id === notificationId 
          ? { ...n, status: 'read', is_read: true } 
          : n
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));

    try {
      await notificationsApi.markAsRead(notificationId);
    } catch (error) {
      console.error('❌ Erreur marquage comme lu:', error);
      // Rollback en cas d'erreur
      setRecentNotifications(prev => 
        prev.map(n => 
          n.notification_id === notificationId 
            ? { ...n, status: 'sent', is_read: false } 
            : n
        )
      );
      setUnreadCount(prev => prev + 1);
      throw error;
    }
  }, []);

  /**
   * Marquer toutes les notifications comme lues
   */
  const markAllAsRead = useCallback(async () => {
    // Mise à jour optimiste
    const previousNotifications = recentNotifications;
    const previousCount = unreadCount;

    setRecentNotifications(prev => 
      prev.map(n => ({ ...n, status: 'read', is_read: true }))
    );
    setUnreadCount(0);

    try {
      await notificationsApi.markAllAsRead();
    } catch (error) {
      console.error('❌ Erreur marquage tout comme lu:', error);
      // Rollback
      setRecentNotifications(previousNotifications);
      setUnreadCount(previousCount);
      throw error;
    }
  }, [recentNotifications, unreadCount]);

  /**
   * Gérer une nouvelle notification reçue en temps réel
   */
  const handleNewNotification = useCallback((data) => {
    const notification = {
      ...data.notification,
      notification_id: data.notification.notification_id || data.notification.id || Date.now(),
      status: 'sent',
      is_read: false,
      created_at: data.notification.created_at || data.timestamp || new Date().toISOString(),
      type: data.notification.type || 'info',
    };

    // Incrémenter le compteur (le backend envoie aussi unread_count)
    if (typeof data.unread_count === 'number') {
      setUnreadCount(data.unread_count);
    } else {
      setUnreadCount(prev => prev + 1);
    }

    // Stocker la nouvelle notification
    setNewNotification(notification);

    // Ajouter aux notifications récentes (max 10)
    setRecentNotifications(prev => [notification, ...prev].slice(0, 10));

    // Jouer le son
    playNotificationSound();

    // Afficher notification navigateur
    showBrowserNotification(notification);
  }, [playNotificationSound, showBrowserNotification]);

  /**
   * S'abonner à un canal de notifications
   */
  const subscribeToChannel = useCallback((channelType, id) => {
    if (!echoRef.current || !id) return null;
    const channelName = `${channelType}.notifications.${id}`;
    try {
      const channel = echoRef.current.private(channelName)
        .listen('.notification.new', (data) => {
          handleNewNotification(data);
        })
        .subscribed(() => {
          setIsConnected(true);
          setError(null);
        })
        .error((err) => {
          console.error(`❌ Erreur canal ${channelName}:`, err);
          setError(`Erreur de connexion au canal ${channelType}`);
        });

      return channel;
    } catch (err) {
      console.error(`❌ Erreur souscription ${channelName}:`, err);
      return null;
    }
  }, [handleNewNotification]);

  // ==================== EFFETS ====================

  /**
   * Initialiser Echo et s'abonner aux canaux
   */
  useEffect(() => {
    if (!userId) {
      console.warn('⚠️ useRealtimeNotifications: userId manquant');
      return;
    }

    try {
      // Initialiser Echo si nécessaire
      if (!echoRef.current) {
        echoRef.current = initEcho();
        
        if (!echoRef.current) {
          console.error('❌ Impossible d\'initialiser Echo');
          setError('Connexion WebSocket impossible');
          return;
        }
      }

      // S'abonner au canal utilisateur
      userChannelRef.current = subscribeToChannel('user', userId);

      // S'abonner au canal hôtel si disponible
      if (hotelId) {
        hotelChannelRef.current = subscribeToChannel('hotel', hotelId);
      }

      // Demander la permission pour les notifications
      requestNotificationPermission();

    } catch (err) {
      console.error('❌ Erreur initialisation notifications temps réel:', err);
      setError('Erreur d\'initialisation');
      setIsConnected(false);
    }

    // ==================== CLEANUP ====================
    return () => {
      if (echoRef.current) {
        try {
          if (userChannelRef.current) {
            echoRef.current.leave(`user.notifications.${userId}`);
          }
          if (hotelId && hotelChannelRef.current) {
            echoRef.current.leave(`hotel.notifications.${hotelId}`);
          }
        } catch (err) {
          console.error('❌ Erreur lors de la déconnexion:', err);
        }
      }
    };
  }, [userId, hotelId, subscribeToChannel, requestNotificationPermission]);

  /**
   * Créer l'élément audio pour les notifications sonores
   */
  useEffect(() => {
    audioRef.current = new Audio('/sounds/notification.mp3');
    audioRef.current.volume = 0.8;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  /**
   * Charger les notifications au démarrage
   */
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // ==================== RETOUR ====================
  return {
    // États
    notifications: recentNotifications,
    unreadCount,
    newNotification,
    isConnected,
    isLoading,
    error,
    
    // Fonctions
    markAsRead,
    markAllAsRead,
    resetUnreadCount,
    refreshNotifications: loadNotifications,
    requestNotificationPermission
  };
};

export default useRealtimeNotifications;
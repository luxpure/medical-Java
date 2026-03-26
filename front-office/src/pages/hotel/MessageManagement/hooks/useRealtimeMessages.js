import { useEffect, useState, useCallback, useRef } from 'react';
import { initEcho } from '../../../../utils/echo-config';

/**
 * 🎣 Hook personnalisé pour gérer les messages en temps réel
 * 
 * @param {number} hotelId - ID de l'hôtel
 * @returns {Object} État et fonctions pour gérer les messages temps réel
 */
export const useRealtimeMessages = (hotelId) => {
  // ==================== ÉTATS ====================
  const [unreadCount, setUnreadCount] = useState(0);
  const [newMessage, setNewMessage] = useState(null);
  const [recentMessages, setRecentMessages] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);

  // ==================== REFS ====================
  const echoRef = useRef(null);
  const channelRef = useRef(null);
  const audioRef = useRef(null);

  // ==================== CALLBACKS ====================

  /**
   * Réinitialiser le compteur de messages non lus
   */
  const resetUnreadCount = useCallback(() => {
    setUnreadCount(0);
    setRecentMessages([]);
  }, []);

  /**
   * Jouer un son de notification
   */
  const playNotificationSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.play().catch(err => {
        console.warn('Impossible de jouer le son:', err);
      });
    }
  }, []);

  /**
   * Afficher une notification navigateur
   */
  const showBrowserNotification = useCallback((message) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Nouveau message reçu', {
        body: `${message.nom} : ${message.sujet}`,
        icon: '/logo.png',
        badge: '/logo-small.png',
        tag: `message-${message.id}`,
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
      const permission = await Notification.requestPermission();
    }
  }, []);

  // ==================== EFFETS ====================

  /**
   * Initialiser la connexion WebSocket et écouter les messages
   */
  useEffect(() => {
    if (!hotelId) {
      console.warn('⚠️ useRealtimeMessages: hotelId manquant');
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

      const echo = echoRef.current;
      const channelName = `hotel.${hotelId}.messages`;
      // S'abonner au canal privé
      const channel = echo.private(channelName)
        .listen('.message.received', (data) => {
          // Incrémenter le compteur
          setUnreadCount(prev => prev + 1);

          // Stocker le nouveau message
          setNewMessage(data);

          // Ajouter aux messages récents (max 5)
          setRecentMessages(prev => [data, ...prev].slice(0, 5));

          // Jouer le son
          playNotificationSound();

          // Afficher notification navigateur
          showBrowserNotification(data);
        })
        .subscribed(() => {
          setIsConnected(true);
          setError(null);
        })
        .error((err) => {
          console.error('❌ Erreur canal messages:', err);
          setIsConnected(false);
          setError('Erreur de connexion au canal messages');
        });

      channelRef.current = channel;

      // Demander la permission pour les notifications
      requestNotificationPermission();

    } catch (err) {
      console.error('❌ Erreur initialisation messages temps réel:', err);
      setError('Erreur d\'initialisation');
      setIsConnected(false);
    }

    // ==================== CLEANUP ====================
    return () => {
      if (echoRef.current && channelRef.current) {
        try {
          echoRef.current.leave(`hotel.${hotelId}.messages`);
        } catch (err) {
          console.error('Erreur lors de la déconnexion:', err);
        }
      }
    };
  }, [hotelId, playNotificationSound, showBrowserNotification, requestNotificationPermission]);

  /**
   * Créer l'élément audio pour les notifications sonores
   */
  useEffect(() => {
    // Créer un élément audio pour le son de notification
    audioRef.current = new Audio('/sounds/notification.mp3');
    audioRef.current.volume = 0.8;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);
  // ==================== RETOUR ====================
  return {
    // États
    unreadCount,
    newMessage,
    recentMessages,
    isConnected,
    error,
    
    // Fonctions
    resetUnreadCount,
    requestNotificationPermission
  };
};
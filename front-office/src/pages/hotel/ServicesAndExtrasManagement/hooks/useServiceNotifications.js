// hooks/useServiceNotifications.js

import { useEffect, useState } from 'react';
import { initEcho } from '../../../../utils/echo-config';

const useServiceNotifications = (onNotificationReceived) => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // ✅ Utiliser votre config Echo existante
    const echo = initEcho();

    if (!echo) {
      console.warn('❌ Echo non initialisé (token manquant)');
      setIsConnected(false);
      return;
    }

    // ✅ Écouter le canal PUBLIC 'services-updates'
    const channel = echo.channel('services-updates');

    channel
      .listen('.status-changed', (event) => {
        console.log('📡 Notification Reverb reçue:', event);
        onNotificationReceived?.(event.notification);
      })
      .error((error) => {
        console.error('❌ Erreur WebSocket:', error);
        setIsConnected(false);
      });

    setIsConnected(true);
    console.log('✅ WebSocket Reverb connecté au canal services-updates');

    // Cleanup
    return () => {
      echo.leaveChannel('services-updates');
      setIsConnected(false);
      console.log('🔌 WebSocket déconnecté');
    };
  }, [onNotificationReceived]);

  return { isConnected };
};

export default useServiceNotifications;
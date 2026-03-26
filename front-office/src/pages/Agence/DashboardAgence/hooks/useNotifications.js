import { useState, useEffect } from 'react';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([
    { id: 1, titre: 'Nouvelle réservation', message: 'RES-2025-001 confirmée', time: 'Il y a 5 min', read: false, type: 'success' },
    { id: 2, titre: 'Paiement confirmé', message: '8,500 MAD reçus', time: 'Il y a 1h', read: false, type: 'info' },
    { id: 3, titre: 'Message reçu', message: 'Atlas Palace vous a envoyé un message', time: 'Il y a 2h', read: true, type: 'info' }
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead
  };
};
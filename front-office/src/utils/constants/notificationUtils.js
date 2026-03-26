// utils/notificationUtils.js
export const NOTIFICATION_CONFIG = {
  reservation_externe: { icon: '🏨', bg: 'bg-blue-50 border-blue-200', text: 'text-blue-700', gradient: 'from-blue-500 to-blue-600' },
  reservation_interne: { icon: '🏨', bg: 'bg-blue-50 border-blue-200', text: 'text-blue-700', gradient: 'from-blue-500 to-blue-600' },
  facture: { icon: '🧾', bg: 'bg-green-50 border-green-200', text: 'text-green-700', gradient: 'from-green-500 to-green-600' },
  paiement_interne: { icon: '💳', bg: 'bg-purple-50 border-purple-200', text: 'text-purple-700', gradient: 'from-purple-500 to-purple-600' },
  reservation_annulée: {icon: '❌',bg: 'bg-red-50 border-red-200',text: 'text-red-700',gradient: 'from-red-500 to-red-600'},
  system: { icon: '⚙️', bg: 'bg-gray-50 border-gray-200', text: 'text-gray-700', gradient: 'from-gray-500 to-gray-600' },
  maintenance: { icon: '🔧', bg: 'bg-orange-50 border-orange-200', text: 'text-orange-700', gradient: 'from-orange-500 to-orange-600' },
  warning: { icon: '⚠️', bg: 'bg-red-50 border-red-200', text: 'text-red-700', gradient: 'from-red-500 to-red-600' },
  info: { icon: 'ℹ️', bg: 'bg-cyan-50 border-cyan-200', text: 'text-cyan-700', gradient: 'from-cyan-500 to-cyan-600' }
};

export const getNotificationConfig = (type) => {
  return NOTIFICATION_CONFIG[type] || { 
    icon: '🔔', 
    bg: 'bg-gray-50 border-gray-200', 
    text: 'text-gray-700', 
    gradient: 'from-gray-500 to-gray-600' 
  };
};

export const formatTimeAgo = (dateString) => {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours} h`;
    if (diffDays < 7) return `Il y a ${diffDays} j`;
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  } catch {
    return 'Date inconnue';
  }
};

export const formatDateTime = (dateString) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return 'Date inconnue';
  }
};
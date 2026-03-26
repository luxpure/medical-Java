// components/NotificationComponents.jsx
import React from 'react';
import { Bell, Clock, Wifi, WifiOff } from 'lucide-react';
import {getNotificationConfig ,formatTimeAgo } from '../../../../utils/constants/notificationUtils';

export const NotificationHeader = ({ title, subtitle, isConnected, unreadCount, onMarkAllAsRead, showMarkAll = false }) => (
  <div className="flex items-center justify-between mb-6">
    <div className="flex items-center gap-3">
      <div className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
        <Bell size={22} className="text-white" />
      </div>
      <div>
        <h3 className="text-xl font-bold text-gray-900">{title}</h3>
        <div className="flex items-center gap-2 mt-1">
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs ${
            isConnected ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
          }`}>
            {isConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
            <span className="font-medium">{isConnected ? 'En ligne' : 'Hors ligne'}</span>
          </div>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      </div>
    </div>
    {showMarkAll && unreadCount > 0 && (
      <button
        onClick={onMarkAllAsRead}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        <CheckCheck size={18} />
        Tout marquer comme lu
      </button>
    )}
  </div>
);

export const NotificationItem = ({ 
  notification, 
  isSelected = false, 
  onClick, 
  showStatus = true,
  compact = false 
}) => {
  const config = getNotificationConfig(notification.type);
  const isUnread = notification.status === 'sent';

  return (
    <div 
      className={`p-4 rounded-xl border-l-4 ${config.bg} transition-all duration-300 cursor-pointer hover:shadow-md group ${
        isSelected ? 'ring-2 ring-blue-300 transform scale-[1.02]' : ''
      } ${isUnread && !isSelected ? 'ring-1 ring-blue-200' : 'opacity-90'}`}
      onClick={() => onClick(notification)}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-lg border transition-colors ${
          isUnread ? 'bg-white shadow-sm border-gray-200' : 'bg-gray-100 border-gray-300'
        }`}>
          <span className="text-lg">{config.icon}</span>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <p className={`font-semibold text-sm leading-tight ${
              isUnread ? 'text-gray-900' : 'text-gray-600'
            }`}>
              {notification.titre || 'Notification sans titre'}
            </p>
            {showStatus && isUnread && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                Nouveau
              </div>
            )}
          </div>
          
          <p className="text-sm text-gray-600 leading-relaxed mb-2 line-clamp-2">
            {notification.message || 'Aucun message'}
          </p>
          
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock size={12} />
            <span>{formatTimeAgo(notification.created_at)}</span>
            {!compact && (
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.text} ${config.bg}`}>
                {notification.type}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const EmptyState = ({ title = "Aucune notification", message = "Tout est à jour" }) => (
  <div className="text-center py-8">
    <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
      <Bell size={32} className="text-gray-400" />
    </div>
    <h4 className="font-semibold text-gray-900 mb-2">{title}</h4>
    <p className="text-sm text-gray-600">{message}</p>
  </div>
);
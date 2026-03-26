import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Wifi, WifiOff, ExternalLink, X, Clock } from 'lucide-react';
import useRealtimeNotifications from '../hooks/useRealtimeNotifications';
import {useAuth} from '../../../../hooks/useAuth'
import { getNotificationConfig, formatTimeAgo } from '../../../../utils/constants/notificationUtils';

const NotificationBell = () => {
  const { user } = useAuth();
  const { notifications, unreadCount, isConnected, markAsRead, markAllAsRead, isLoading, refreshNotifications } = useRealtimeNotifications(user.idUtilisateur,user.idHotel);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const recentNotifications = notifications.slice(0, 3);
  useEffect(() => {
    if (isOpen) {
      refreshNotifications();
    }
  }, [isOpen, refreshNotifications]);
  const handleNotificationClick = (notification) => {
    const id = notification.notification_id || notification.id;
    // On marque comme lu seulement si c'est nécessaire
    if (!notification.is_read && notification.status !== 'read') {
      markAsRead(id);
    }
    setIsOpen(false);
    navigate(`/hotel/notifications?notification=${id}`);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bouton Bell avec style élégant */}
      <button 
        className="relative p-3 text-slate-600 hover:text-blue-600 hover:bg-blue-50/80 rounded-2xl transition-all duration-300 group backdrop-blur-sm"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="relative">
          <Bell size={22} className="group-hover:scale-110 transition-transform duration-300" />
          {unreadCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-rose-600 text-white text-xs font-bold min-w-[20px] h-5 rounded-full flex items-center justify-center shadow-lg animate-pulse ring-2 ring-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </div>
        <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white shadow-sm ${
          isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
        }`} />
      </button>

      {/* Dropdown avec style premium */}
      {isOpen && (
        <div className="absolute right-0 top-16 w-96 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 z-50 animate-in slide-in-from-top-5 duration-300">
          {/* Header avec gradient */}
          <div className="p-5 border-b border-slate-100/50 bg-gradient-to-r from-blue-50/50 to-slate-50/30 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                  <Bell size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">Notifications</h3>
                  <div className="flex items-center gap-2 text-sm">
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full backdrop-blur-sm ${
                      isConnected ? 'bg-emerald-100/80 text-emerald-700' : 'bg-rose-100/80 text-rose-700'
                    }`}>
                      {isConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
                      <span className="font-medium text-xs">{isConnected ? 'En ligne' : 'Hors ligne'}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead} 
                    className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50/80 rounded-xl transition-all duration-200 backdrop-blur-sm"
                  >
                    <CheckCheck size={18} />
                  </button>
                )}
                <Link 
                  to="/hotel/notifications" 
                  onClick={() => setIsOpen(false)} 
                  className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50/80 rounded-xl transition-all duration-200 backdrop-blur-sm"
                >
                  <ExternalLink size={18} />
                </Link>
                <button 
                  onClick={() => setIsOpen(false)} 
                  className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100/80 rounded-xl transition-all duration-200 backdrop-blur-sm"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Liste des notifications avec style élégant */}
          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-3"></div>
                <p className="text-slate-500 text-sm">Chargement...</p>
              </div>
            ) : recentNotifications.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <div className="w-16 h-16 bg-slate-100/50 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                  <Bell size={28} className="text-slate-400" />
                </div>
                <h4 className="font-semibold text-slate-900 mb-2">Aucune notification</h4>
                <p className="text-sm text-slate-600">Les nouvelles notifications apparaîtront ici</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100/50">
                {recentNotifications.map((notification) => {
                  const isUnread = notification.status === 'sent';
                  const config = getNotificationConfig(notification.type);
                  
                  return (
                    <div 
                      key={notification.notification_id} 
                      className="p-4 transition-all duration-300 cursor-pointer group/notification hover:bg-blue-50/30 backdrop-blur-sm"
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-2.5 rounded-xl border backdrop-blur-sm transition-all duration-300 ${
                          isUnread 
                            ? 'bg-blue-50/80 border-blue-200/50 shadow-sm' 
                            : 'bg-slate-50/80 border-slate-200/50'
                        }`}>
                          <span className="text-lg">{config.icon}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <p className={`font-medium text-sm leading-tight ${
                              isUnread ? 'text-slate-900 font-semibold' : 'text-slate-600'
                            }`}>
                              {notification.titre}
                            </p>
                            {isUnread && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0 animate-pulse ring-2 ring-blue-200"></div>
                            )}
                          </div>
                          <p className="text-sm text-slate-600 leading-relaxed mb-2 line-clamp-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <Clock size={12} />
                            <span>{formatTimeAgo(notification.created_at)}</span>
                          </div>
                        </div>
                      </div>
                      {/* Barre de progression élégante */}
                      <div className={`mt-3 h-0.5 rounded-full transition-all duration-500 ${
                        isUnread 
                          ? 'bg-gradient-to-r from-blue-500 to-blue-600 w-0 group-hover/notification:w-full opacity-80' 
                          : 'bg-slate-200 w-full'
                      }`} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer avec style cohérent */}
          {recentNotifications.length > 0 && (
            <div className="p-4 border-t border-slate-100/50 bg-slate-50/30 backdrop-blur-sm rounded-b-2xl">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <span className="text-slate-600 font-medium">{unreadCount} non lu{unreadCount > 1 ? 's' : ''}</span>
                  <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                  <span className="text-slate-500">{notifications.length} au total</span>
                </div>
                <Link 
                  to="/hotel/notifications"
                  className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-semibold transition-all duration-200 group/link"
                  onClick={() => setIsOpen(false)}
                >
                  Voir tout
                  <ExternalLink size={14} className="group-hover/link:translate-x-0.5 transition-transform duration-200" />
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
import {useEffect} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, ChevronRight, Clock } from 'lucide-react';
import useRealtimeNotifications from '../hooks/useRealtimeNotifications';
import {useAuth} from '../../../../hooks/useAuth'
import { getNotificationConfig, formatTimeAgo } from '../../../../utils/constants/notificationUtils';

const NotificationsPanel = () => {
  const { user } = useAuth();
  const { notifications, unreadCount, markAsRead, refreshNotifications } = useRealtimeNotifications(user.idUtilisateur,user.idHotel);  
  const recentNotifications = notifications.slice(0, 4);
  const navigate = useNavigate();
  useEffect(() => {
    refreshNotifications(); // S'assure que le panel du dashboard est frais
  }, [refreshNotifications]);
  const isUnread = !notifications.is_read && notifications.status !== 'read';
  const handleNotificationClick = (notification) => {
    if (isUnread) markAsRead(notification.notification_id);
    navigate(`/hotel/notifications?notification=${notification.notification_id || notification.id}`);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 hover:shadow-xl transition-all duration-300 group/panel">
      {/* Header avec effet de profondeur */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg group-hover/panel:scale-105 transition-transform duration-300">
            <Bell size={22} className="text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">Notifications Récentes</h3>
            <p className="text-sm text-slate-500 mt-1">Dernières activités de votre hôtel</p>
          </div>
        </div>
        <Link 
          to="/hotel/notifications" 
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold transition-all duration-200 hover:gap-3 group/link"
        >
          Voir tout
          <ChevronRight size={18} className="group-hover/link:translate-x-0.5 transition-transform duration-200" />
        </Link>
      </div>

      {/* Liste des notifications avec style carte */}
      <div className="space-y-3">
        {recentNotifications.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover/panel:scale-110 transition-transform duration-300">
              <Bell size={32} className="text-slate-400" />
            </div>
            <h4 className="font-semibold text-slate-900 mb-2">Aucune notification</h4>
            <p className="text-sm text-slate-600">Tout est à jour</p>
          </div>
        ) : (
          recentNotifications.map((notification) => {
            const config = getNotificationConfig(notification.type);
            const isUnread = notification.status === 'sent';
            
            return (
              <div 
                key={notification.notification_id} 
                className={`p-4 rounded-xl border-l-4 transition-all duration-300 cursor-pointer group/notification hover:shadow-md hover:scale-[1.02] ${
                  isUnread 
                    ? `${config.bg} ring-1 ring-blue-200/50 hover:ring-2 hover:ring-blue-300/50` 
                    : 'bg-slate-50/50 opacity-90 hover:opacity-100'
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="flex items-start gap-3">
                  {/* Icône avec animation */}
                  <div className={`p-2 rounded-lg border transition-all duration-300 group-hover/notification:scale-110 ${
                    isUnread 
                      ? 'bg-white shadow-sm border-slate-200' 
                      : 'bg-slate-100 border-slate-300'
                  }`}>
                    <span className="text-lg">{config.icon}</span>
                  </div>
                  
                  {/* Contenu */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className={`font-semibold text-sm leading-tight ${
                        isUnread ? 'text-slate-900' : 'text-slate-600'
                      }`}>
                        {notification.titre || 'Notification sans titre'}
                      </p>
                      {isUnread && (
                        <div className="flex items-center gap-1.5 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium shadow-sm">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse ring-2 ring-blue-200"></div>
                          Nouveau
                        </div>
                      )}
                    </div>
                    
                    <p className="text-sm text-slate-600 leading-relaxed mb-2 line-clamp-2 group-hover/notification:line-clamp-3 transition-all duration-300">
                      {notification.message || 'Aucun message'}
                    </p>
                    
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Clock size={12} />
                      <span>{formatTimeAgo(notification.created_at)}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium transition-all duration-300 ${
                        isUnread ? config.text : 'text-slate-500'
                      } ${config.bg}`}>
                        {notification.type}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer avec indicateurs */}
      {recentNotifications.length > 0 && (
        <div className="mt-6 pt-4 border-t border-slate-200/50">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse ring-2 ring-blue-200"></div>
              <span className="text-slate-700 font-semibold">
                {unreadCount} non lu{unreadCount > 1 ? 's' : ''}
              </span>
            </div>
            <div className="text-slate-500">
              {notifications.length} notification{notifications.length > 1 ? 's' : ''}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsPanel;
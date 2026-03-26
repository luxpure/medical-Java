// components/NotificationCard.jsx
import React, { memo } from 'react';
import { CheckCheck, Trash2, Calendar, User, MapPin, CreditCard, FileText } from 'lucide-react';

const NotificationCard = memo(({
  notification,
  typeConfig,
  isSelected,
  onMarkAsRead,
  onDelete,
  formatDate
}) => {
  // Extraire les détails de la notification
  const getNotificationDetails = () => {
    const { data } = notification;
    
    if (!data) return null;
    
    const details = {};
    
    if (data.client) details.client = data.client;
    if (data.chambre) details.chambre = data.chambre;
    if (data.dates) details.dates = data.dates;
    if (data.montant) details.montant = data.montant;
    if (data.reference) details.reference = data.reference;
    
    return Object.keys(details).length > 0 ? details : null;
  };

  const details = getNotificationDetails();
  const isRead = notification.is_read || notification.status === 'read';

  const baseStyle = typeConfig.bgColor;
  const cardStyle = isSelected
    ? `bg-gradient-to-r from-amber-50/90 to-yellow-50/70 border-l-4 border-amber-500 ring-2 ring-amber-200 shadow-lg transform scale-[1.02]`
    : `hover:bg-gradient-to-r ${!isRead ? `hover:from-blue-50 hover:to-white` : 'hover:from-gray-50 hover:to-white'}`;

  return (
    <div className={`p-6 transition-all duration-300 ${baseStyle} ${cardStyle}`}>
      <div className="flex items-start justify-between gap-6">
        <div className="flex items-start gap-4 flex-1 min-w-0">
          {/* Icône et badge de type */}
          <div className="flex flex-col items-center gap-3">
            <div className={`p-3 rounded-xl border shadow-sm transition-all duration-300 ${
              isSelected 
                ? 'bg-amber-100 border-amber-300 transform scale-110' 
                : 'bg-white border-gray-200'
            }`}>
              <span className="text-2xl">{typeConfig.icon}</span>
            </div>
            <span className={`px-2 py-1 text-xs font-bold rounded-full border transition-all duration-300 ${
              isSelected 
                ? 'bg-amber-500 text-white border-amber-600' 
                : typeConfig.color
            }`}>
              {typeConfig.label}
            </span>
          </div>
          
          {/* Contenu */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <h4 className={`text-lg font-bold transition-colors duration-300 ${
                isSelected 
                  ? 'text-amber-900' 
                  : !isRead 
                    ? 'text-gray-900' 
                    : 'text-gray-700'
              }`}>
                {notification.titre}
              </h4>
              
              {isSelected && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-500 text-white text-xs font-bold rounded-full animate-pulse">
                  <span>⭐</span>
                  Sélectionnée
                </span>
              )}
              
              <span className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-300 ${
                isSelected
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : !isRead 
                    ? 'bg-red-100 text-red-700' 
                    : 'bg-green-100 text-green-700'
              }`}>
                {!isRead ? 'NON LU' : 'LU'}
              </span>
            </div>
            
            <p className={`mb-4 leading-relaxed transition-colors duration-300 ${
              isSelected ? 'text-amber-800 font-medium' : 'text-gray-600'
            }`}>
              {notification.message}
            </p>
            
            {/* Détails supplémentaires */}
            {details && (
              <div className={`mb-4 p-4 rounded-xl border transition-all duration-300 ${
                isSelected 
                  ? 'bg-amber-50/80 border-amber-200 shadow-sm' 
                  : 'bg-gray-50/80 border-gray-200'
              }`}>
                <h5 className={`font-semibold mb-3 flex items-center gap-2 transition-colors duration-300 ${
                  isSelected ? 'text-amber-900' : 'text-gray-900'
                }`}>
                  <FileText size={16} className={isSelected ? 'text-amber-600' : 'text-gray-500'} />
                  Détails supplémentaires
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                  {Object.entries(details).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-2">
                      {key === 'client' && <User size={14} className={isSelected ? 'text-amber-500' : 'text-gray-500'} />}
                      {key === 'dates' && <Calendar size={14} className={isSelected ? 'text-amber-500' : 'text-gray-500'} />}
                      {key === 'montant' && <CreditCard size={14} className={isSelected ? 'text-amber-500' : 'text-gray-500'} />}
                      {key === 'chambre' && <MapPin size={14} className={isSelected ? 'text-amber-500' : 'text-gray-500'} />}
                      <span className={`font-medium capitalize transition-colors duration-300 ${
                        isSelected ? 'text-amber-700' : 'text-gray-600'
                      }`}>
                        {key}:
                      </span>
                      <span className={isSelected ? 'text-amber-900 font-medium' : 'text-gray-800'}>
                        {String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className={`flex items-center gap-4 text-sm transition-colors duration-300 ${
              isSelected ? 'text-amber-600 font-medium' : 'text-gray-500'
            }`}>
              <Calendar size={16} />
              <span>{formatDate(notification.created_at)}</span>
            </div>
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {!isRead && (
            <button
              onClick={() => onMarkAsRead(notification.notification_id)}
              className={`p-3 rounded-xl transition-all duration-200 hover:scale-110 ${
                isSelected 
                  ? 'text-amber-600 hover:bg-amber-100' 
                  : 'text-green-600 hover:bg-green-50'
              }`}
              title="Marquer comme lu"
            >
              <CheckCheck size={20} />
            </button>
          )}
          <button
            onClick={() => onDelete(notification.notification_id)}
            className={`p-3 rounded-xl transition-all duration-200 hover:scale-110 ${
              isSelected 
                ? 'text-amber-600 hover:bg-amber-100' 
                : 'text-red-600 hover:bg-red-50'
            }`}
            title="Supprimer"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>
      
      {/* Barre de progression */}
      <div className={`mt-4 h-1 rounded-full transition-all duration-300 ${
        isSelected 
          ? 'bg-gradient-to-r from-amber-400 to-amber-600 w-full shadow-sm' 
          : `bg-gradient-to-r ${typeConfig.gradient} ${!isRead ? 'w-full' : 'w-1/2 opacity-50'}`
      }`} />
    </div>
  );
});

NotificationCard.displayName = 'NotificationCard';

export default NotificationCard;
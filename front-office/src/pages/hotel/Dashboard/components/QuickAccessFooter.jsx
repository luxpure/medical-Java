// components/QuickAccessFooter.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  Bed, 
  Hotel, 
  CreditCard, 
  Bell, 
  Settings, 
  MessageSquare,
  FileText 
} from 'lucide-react';

const QuickAccessFooter = () => {
  // Items de menu pour l'accès rapide
  const menuItems = [
    { id:"hotel-info", label: 'Informations Hôtel', icon: Hotel, path: '/hotel/info' },
    { id:"rooms", label: 'Gestion Chambres', icon: Bed, path: '/hotel/rooms' },
    { id:"reservations", label: 'Gestion Réservations', icon: Calendar, path: '/hotel/reservations' },
    { id:"paiement", label: 'Gestion Paiement', icon: CreditCard, path: '/hotel/paiements' },
    { id:"facture", label: 'Gestion Factures', icon: FileText, path: '/hotel/factures' },
    { id: "Notifications", label: 'Notifications', icon: Bell, path: '/hotel/notifications' },
    { id: "Configuration", label: 'Configuration', icon: Settings, path: '/hotel' }
  ];

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Accès Rapide</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <Link
              key={item.id}
              to={item.path}
              className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 hover:border-blue-300 group"
            >
              <IconComponent className="h-8 w-8 text-blue-600 mb-2 group-hover:scale-110 transition-transform duration-200" />
              <span className="text-sm font-medium text-gray-900 text-center leading-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default React.memo(QuickAccessFooter);
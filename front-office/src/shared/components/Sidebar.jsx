// src/components/layout/Sidebar.jsx

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Hotel, Bed, Calendar, CreditCard, FileText, Settings, Bell, Users, Building, ChevronLeft, ChevronRight, Home, PieChart, MessageSquare, User, Book, Tv, Search, ChevronDown, ChevronUp,LogOut ,Sparkles,Coffee,} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

// ========================================
// CONFIGURATION DES MENUS PAR RÔLE
// ========================================

const getMenuConfig = (user) => {
  const baseMenu = [
    { 
      id: 'dashboard', 
      label: 'Tableau de bord', 
      icon: Home, 
      path: `/${user?.role}`,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      priority: 1
    }
  ];

  // Menu Hôtel
  if (user?.role === 'hotel') {
    return [
      ...baseMenu,
      { 
        id: 'reservations', 
        label: 'Réservations', 
        icon: Calendar, 
        path: '/hotel/reservations',
        color: 'text-orange-600',
        bgColor: 'bg-orange-100',
        priority: 2
      },
      { 
        id: 'calendrier',
        label: 'Calendrier PMS',
        icon: Calendar,
        path: '/hotel/calendrier',
        color: 'text-purple-600',
        bgColor: 'bg-purple-100',
        priority: 3
      },
      {
        id: 'room-management',
        label: 'Gestion Chambres',
        icon: Bed,
        color: 'text-green-600',
        bgColor: 'bg-green-100',
        priority: 4,
        isDropdown: true,
        items: [
          { 
            id: 'rooms', 
            label: 'Chambres', 
            icon: Bed, 
            path: '/hotel/rooms',
            color: 'text-green-600',
            bgColor: 'bg-green-100'
          },
          { 
            id: 'roomstype', 
            label: 'Types de Chambres', 
            icon: Bed, 
            path: '/hotel/roomstype',
            color: 'text-green-600',
            bgColor: 'bg-green-100'
          }
        ]
      },
      { 
        id: 'services-extras', 
        label: 'Services & Extras', 
        icon: Sparkles, 
        path: '/hotel/services',
        color: 'text-rose-600', 
        bgColor: 'bg-rose-100',
        priority: 5 
      },
      { 
        id: 'clients', 
        label: 'Clients', 
        icon: User, 
        path: '/hotel/clients',
        color: 'text-cyan-600',
        bgColor: 'bg-cyan-100',
        priority: 6
      },
      { 
        id: 'payments', 
        label: 'Paiements', 
        icon: CreditCard, 
        path: '/hotel/paiements',
        color: 'text-teal-600',
        bgColor: 'bg-teal-100',
        priority: 7
      },
      { 
        id: 'factures', 
        label: 'Factures', 
        icon: FileText, 
        path: '/hotel/factures',
        color: 'text-indigo-600',
        bgColor: 'bg-indigo-100',
        priority: 8
      },
      { 
        id: 'messages', 
        label: 'Messages', 
        icon: MessageSquare, 
        path: '/hotel/messages',
        color: 'text-pink-600',
        bgColor: 'bg-pink-100',
        priority: 9
      },
      { 
        id: 'notifications', 
        label: 'Notifications', 
        icon: Bell, 
        path: '/hotel/notifications',
        color: 'text-red-600',
        bgColor: 'bg-red-100',
        priority: 10
      },
      { 
        id: 'BookingEngine', 
        label: 'Booking Engine', 
        icon: Book, 
        path: '/hotel/booking-engine',
        color: 'text-violet-600',
        bgColor: 'bg-violet-100',
        priority: 11,
        isExternal: true,
        externalPath: `/booking/${user?.slug}`
      },
      { 
        id: 'ChannelManager', 
        label: 'Channel Manager', 
        icon: Tv, 
        path: '/hotel/channel-manager',
        color: 'text-amber-600',
        bgColor: 'bg-amber-100',
        priority: 12
      },
      { 
        id: 'info', 
        label: 'Informations Hôtel', 
        icon: Hotel, 
        path: '/hotel/info',
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        priority: 13
      }
    ];
  }

  // Menu Agence
  if (user?.role === 'agence') {
    return [
      ...baseMenu,
      { 
        id: 'hotel-search', 
        label: 'Recherche d\'hôtels', 
        icon: Search, 
        path: '/agence/hotel-search',
        color: 'text-green-600',
        bgColor: 'bg-green-100',
        priority: 2
      },
      { 
        id: 'clients', 
        label: 'Clients', 
        icon: Users, 
        path: '/agence/clients',
        color: 'text-purple-600',
        bgColor: 'bg-purple-100',
        priority: 3
      },
      { 
        id: 'factures', 
        label: 'Factures', 
        icon: FileText, 
        path: '/agence/factures',
        color: 'text-indigo-600',
        bgColor: 'bg-indigo-100',
        priority: 4
      },
      { 
        id: 'infos',
        label: 'Informations Agence',
        icon: Building, 
        path: '/agence/infos',
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        priority: 5
      }
    ];
  }

  // Menu Admin
  if (user?.role === 'admin') {
    return [
      ...baseMenu,
      { 
        id: 'users', 
        label: 'Utilisateurs', 
        icon: Users, 
        path: '/admin/users',
        color: 'text-blue-600',
        bgColor: 'bg-blue-100',
        priority: 2
      },
      { 
        id: 'hotels', 
        label: 'Hôtels', 
        icon: Hotel, 
        path: '/admin/hotels',
        color: 'text-green-600',
        bgColor: 'bg-green-100',
        priority: 3
      },
      { 
        id: 'agencies', 
        label: 'Agences', 
        icon: Building, 
        path: '/admin/agencies',
        color: 'text-purple-600',
        bgColor: 'bg-purple-100',
        priority: 4
      },
      { 
        id: 'analytics', 
        label: 'Analytics', 
        icon: PieChart, 
        path: '/admin/analytics',
        color: 'text-orange-600',
        bgColor: 'bg-orange-100',
        priority: 5
      },
      { 
        id: 'settings', 
        label: 'Paramètres', 
        icon: Settings, 
        path: '/admin/settings',
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        priority: 6
      }
    ];
  }

  return baseMenu;
};

// ========================================
// COMPOSANT PRINCIPAL SIDEBAR
// ========================================

const Sidebar = ({ isCollapsed, onToggle, onClose, isMobile }) => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [hoveredItem, setHoveredItem] = useState(null);
  const [expandedDropdowns, setExpandedDropdowns] = useState({});

  const menuItems = getMenuConfig(user).sort((a, b) => (a.priority || 99) - (b.priority || 99));

  // ========================================
  // FONCTIONS UTILITAIRES
  // ========================================

  const toggleDropdown = (dropdownId) => {
    setExpandedDropdowns(prev => ({
      ...prev,
      [dropdownId]: !prev[dropdownId]
    }));
  };

  const isActive = (path) => {
    if (!path) return false;
    if (path === `/${user?.role}`) return location.pathname === path;
    return location.pathname === path || 
           location.pathname === `${path}/` ||
           location.pathname.startsWith(`${path}/`);
  };

  const isDropdownItemActive = (dropdownItems) => {
    return dropdownItems?.some(item => isActive(item.path)) || false;
  };

  const handleMenuClick = () => {
    if (isMobile && onClose) {
      onClose();
    }
  };

  // ========================================
  // RENDU DES COMPOSANTS
  // ========================================

  const renderTooltip = (label) => {
    if (isMobile || !isCollapsed) return null;
    
    return (
      <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg whitespace-nowrap z-50 pointer-events-none">
        {label}
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-gray-900 rotate-45" />
      </div>
    );
  };

  const renderDropdownItem = (item) => {
    const IconComponent = item.icon;
    const active = isActive(item.path);
    
    return (
      <Link
        key={item.id}
        to={item.path}
        onClick={handleMenuClick}
        className={`group flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
          active
            ? `${item.bgColor} ${item.color}`
            : 'text-gray-600 hover:bg-gray-50'
        }`}
      >
        <IconComponent className={`h-4 w-4 flex-shrink-0 ${active ? item.color : 'text-gray-500'}`} />
        {!isCollapsed && (
          <span className="font-medium text-sm truncate">{item.label}</span>
        )}
      </Link>
    );
  };

  const renderExternalLink = (item) => {
    const IconComponent = item.icon;
    
    return (
      <a
        key={item.id}
        href={item.externalPath}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleMenuClick}
        onMouseEnter={() => setHoveredItem(item.id)}
        onMouseLeave={() => setHoveredItem(null)}
        className="group flex items-center space-x-3 px-3 py-3 rounded-xl transition-all duration-200 relative text-gray-700 hover:bg-gray-50"
      >
        <div className="p-2 rounded-lg transition-all duration-200 group-hover:bg-white group-hover:shadow-sm flex-shrink-0">
          <IconComponent className="h-5 w-5 text-gray-600 group-hover:text-gray-900" />
        </div>
        
        {!isCollapsed && (
          <span className="font-medium text-sm truncate">{item.label}</span>
        )}

        {hoveredItem === item.id && renderTooltip(item.label)}
      </a>
    );
  };

  const renderDropdown = (item) => {
    const IconComponent = item.icon;
    const dropdownActive = isDropdownItemActive(item.items);
    const isExpanded = expandedDropdowns[item.id] && !isCollapsed;
    
    return (
      <div key={item.id} className="space-y-1">
        <button
          onClick={() => toggleDropdown(item.id)}
          onMouseEnter={() => setHoveredItem(item.id)}
          onMouseLeave={() => setHoveredItem(null)}
          className={`group flex items-center justify-between w-full px-3 py-3 rounded-xl transition-all duration-200 relative ${
            dropdownActive
              ? `${item.bgColor} ${item.color} shadow-md`
              : 'text-gray-700 hover:bg-gray-50'
          }`}
        >
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <div className={`p-2 rounded-lg transition-all duration-200 flex-shrink-0 ${
              dropdownActive 
                ? 'bg-white shadow-sm' 
                : 'group-hover:bg-white group-hover:shadow-sm'
            }`}>
              <IconComponent className={`h-5 w-5 ${
                dropdownActive ? item.color : 'text-gray-600 group-hover:text-gray-900'
              }`} />
            </div>
            
            {!isCollapsed && (
              <span className="font-medium text-sm truncate">{item.label}</span>
            )}
          </div>
          
          {!isCollapsed && (
            <div className="transition-transform duration-200 flex-shrink-0 ml-2">
              {isExpanded ? (
                <ChevronUp className="h-4 w-4 text-gray-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-500" />
              )}
            </div>
          )}

          {hoveredItem === item.id && renderTooltip(item.label)}
        </button>
        
        {isExpanded && (
          <div className="ml-3 pl-3 border-l-2 border-gray-200 space-y-1">
            {item.items.map(renderDropdownItem)}
          </div>
        )}
      </div>
    );
  };

  const renderMenuItem = (item) => {
    const IconComponent = item.icon;
    const active = isActive(item.path);
    
    return (
      <Link
        key={item.id}
        to={item.path}
        onClick={handleMenuClick}
        onMouseEnter={() => setHoveredItem(item.id)}
        onMouseLeave={() => setHoveredItem(null)}
        className={`group flex items-center space-x-3 px-3 py-3 rounded-xl transition-all duration-200 relative ${
          active
            ? `${item.bgColor} ${item.color} shadow-md`
            : 'text-gray-700 hover:bg-gray-50'
        }`}
      >
        <div className={`p-2 rounded-lg transition-all duration-200 flex-shrink-0 ${
          active 
            ? 'bg-white shadow-sm' 
            : 'group-hover:bg-white group-hover:shadow-sm'
        }`}>
          <IconComponent className={`h-5 w-5 ${
            active ? item.color : 'text-gray-600 group-hover:text-gray-900'
          }`} />
        </div>
        
        {!isCollapsed && (
          <span className="font-medium text-sm truncate flex-1">{item.label}</span>
        )}
        
        {active && (
          <div className="absolute right-2 w-2 h-2 bg-current rounded-full flex-shrink-0" />
        )}

        {hoveredItem === item.id && renderTooltip(item.label)}
      </Link>
    );
  };

  // ========================================
  // RENDU PRINCIPAL
  // ========================================

  return (
    <div 
      className={`fixed left-0 top-0 h-full bg-white shadow-xl border-r border-gray-200 transition-all duration-300 z-40 flex flex-col ${
        isMobile 
          ? (isCollapsed ? '-translate-x-full' : 'translate-x-0 w-64') 
          : (isCollapsed ? 'w-20' : 'w-64')
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0">
        {!isCollapsed && (
          <div className="flex items-center space-x-2 flex-1 min-w-0">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center flex-shrink-0">
              <Hotel className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold text-gray-900 truncate">HôtelConnect</h1>
              <p className="text-xs text-gray-500 capitalize truncate">{user?.role}</p>
            </div>
          </div>
        )}
        
        {!isMobile && (
          <button
            onClick={onToggle}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 flex-shrink-0"
            aria-label={isCollapsed ? "Développer la sidebar" : "Réduire la sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="h-5 w-5 text-gray-600" />
            ) : (
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            )}
          </button>
        )}
        
        {isMobile && (
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 flex-shrink-0"
            aria-label="Fermer la sidebar"
          >
            <ChevronLeft className="h-5 w-5 text-gray-600" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400">
        <div className="space-y-2">
          {menuItems.map((item) => {
            if (item.isExternal) return renderExternalLink(item);
            if (item.isDropdown) return renderDropdown(item);
            return renderMenuItem(item);
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 flex-shrink-0">
        {!isCollapsed && (
          <div className="mb-4 p-3 bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-sm font-bold">
                  {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.prenom} {user?.nom}
                </p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
              </div>
            </div>
          </div>
        )}
        
        <button 
          onClick={logout}
          className={`w-full flex items-center space-x-3 px-3 py-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200 ${
            isCollapsed ? 'justify-center' : ''
          }`}
          aria-label="Déconnexion"
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          {!isCollapsed && <span className="text-sm font-medium">Déconnexion</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
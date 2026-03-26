import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  Bell, Search, Settings, User, LogOut, Moon, Sun, ChevronDown, Menu, 
  MessageSquare, CircleHelp as HelpCircle, Hotel, Bed, Calendar, 
  CreditCard, FileText, Users, Building, Home, PieChart, Book, Tv, 
  Sparkles, Coffee, ChevronRight
} from 'lucide-react';
import NotificationBell from '../../pages/hotel/NotificationManagement/components/NotificationBell';
import MessageBell from '../../pages/hotel/MessageManagement/components/MessageBell';
import { useAuth } from '../../hooks/useAuth';
import SearchModal from './SearchModal';

// Configuration des groupes de menus par rôle
const getMenuGroups = (user) => {
  const baseDashboard = {
    id: 'dashboard',
    type: 'single',
    label: 'Dashboard',
    icon: Home,
    path: `/${user?.role}`,
    priority: 1
  };

  if (user?.role === 'hotel') {
    return [
      baseDashboard,
      {
        id: 'bookings-group',
        type: 'group',
        label: 'Réservations',
        icon: Calendar,
        priority: 2,
        items: [
          { id: 'reservations', label: 'Réservations', icon: Calendar, path: '/hotel/reservations' },
          { id: 'calendrier', label: 'Calendrier', icon: Calendar, path: '/hotel/calendrier' },
        ]
      },
      {
        id: 'rooms-group',
        type: 'group',
        label: 'Chambres',
        icon: Bed,
        priority: 3,
        items: [
          { id: 'rooms', label: 'Chambres', icon: Bed, path: '/hotel/rooms' },
          { id: 'roomstype', label: 'Types de Chambres', icon: Bed, path: '/hotel/roomstype' },
        ]
      },
      {
        id: 'services',
        type: 'single',
        label: 'Services',
        icon: Sparkles,
        path: '/hotel/services',
        priority: 4
      },
      {
        id: 'clients-group',
        type: 'group',
        label: 'Clients',
        icon: User,
        priority: 5,
        items: [
          { id: 'clients', label: 'Clients', icon: User, path: '/hotel/clients' },
          { id: 'messages', label: 'Messages', icon: MessageSquare, path: '/hotel/messages' },
        ]
      },
      {
        id: 'finance-group',
        type: 'group',
        label: 'Finance',
        icon: CreditCard,
        priority: 6,
        items: [
          { id: 'payments', label: 'Paiements', icon: CreditCard, path: '/hotel/paiements' },
          { id: 'factures', label: 'Factures', icon: FileText, path: '/hotel/factures' },
        ]
      }, 
      {
        id: 'channels-group',
        type: 'group',
        label: 'Canaux',
        icon: Tv,
        priority: 7,
        items: [
          { id: 'booking', label: 'Booking Engine', icon: Book, path: '/hotel/booking-engine', isExternal: true, externalPath: `/booking/${user?.slug}` },
          { id: 'channel', label: 'Channel Manager', icon: Tv, path: '/hotel/channel-manager' },
        ]
      },
      {
        id: 'info',
        type: 'single',
        label: 'Infos',
        icon: Hotel,
        path: '/hotel/info',
        priority: 8
      },
    ];
  }

  if (user?.role === 'agence') {
    return [
      baseDashboard,
      {
        id: 'hotel-search',
        type: 'single',
        label: 'Recherche',
        icon: Search,
        path: '/agence/hotel-search',
        priority: 2
      },
      {
        id: 'clients',
        type: 'single',
        label: 'Clients',
        icon: Users,
        path: '/agence/clients',
        priority: 3
      },
      {
        id: 'factures',
        type: 'single',
        label: 'Factures',
        icon: FileText,
        path: '/agence/factures',
        priority: 4
      },
      {
        id: 'infos',
        type: 'single',
        label: 'Infos',
        icon: Building,
        path: '/agence/infos',
        priority: 5
      }
    ];
  }

  if (user?.role === 'admin') {
    return [
      baseDashboard,
      {
        id: 'management-group',
        type: 'group',
        label: 'Gestion',
        icon: Users,
        priority: 2,
        items: [
          { id: 'users', label: 'Utilisateurs', icon: Users, path: '/admin/users' },
          { id: 'hotels', label: 'Hôtels', icon: Hotel, path: '/admin/hotels' },
          { id: 'agencies', label: 'Agences', icon: Building, path: '/admin/agencies' },
        ]
      },
      {
        id: 'analytics',
        type: 'single',
        label: 'Analytics',
        icon: PieChart,
        path: '/admin/analytics',
        priority: 3
      },
      {
        id: 'settings',
        type: 'single',
        label: 'Paramètres',
        icon: Settings,
        path: '/admin/settings',
        priority: 4
      }
    ];
  }

  return [baseDashboard];
};

const TopNavbar = ({ isMobile }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const userMenuRef = useRef(null);
  const dropdownRefs = useRef({});

  const menuGroups = getMenuGroups(user).sort((a, b) => (a.priority || 99) - (b.priority || 99));
  
  // Limiter les groupes visibles sur desktop (afficher plus selon l'espace disponible)
  const visibleGroups = isMobile ? [] : menuGroups.slice(0, 7);
  const moreGroups = isMobile ? menuGroups : menuGroups.slice(5);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }

      Object.keys(dropdownRefs.current).forEach(key => {
        const dropdown = dropdownRefs.current[key];
        if (dropdown && !dropdown.contains(event.target)) {
          setOpenDropdown(null);
        }
      });
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Close dropdown when route changes
  useEffect(() => {
    setOpenDropdown(null);
    setShowMobileMenu(false);
  }, [location.pathname]);

  const isActive = (path) => {
    if (!path) return false;
    if (path === `/${user?.role}`) return location.pathname === path;
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };
  

  const isGroupActive = (group) => {
    if (group.type === 'single') {
      return isActive(group.path);
    }
    return group.items?.some(item => isActive(item.path));
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const NavLink = ({ item }) => {
    const IconComponent = item.icon;
    const active = isActive(item.path);

    return (
      <Link
        to={item.path}
        onClick={(e) => {
    e.stopPropagation();   // IMPORTANT
    setOpenDropdown(null);
  }}
        className={`group flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all duration-300 ${
          active ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
        }`}
      >
        <IconComponent className="h-4 w-4" />
        <span className="text-sm font-medium">{item.label}</span>
      </Link>
    );
  };


  const NavGroup = ({ group, isMobile = false }) => {
    const IconComponent = group.icon;
    const active = isGroupActive(group);
    const isOpen = openDropdown === group.id;
console.log('item actif aaa:',group);
    if (group.type === 'single') {
      return <NavLink item={group} />;
    }

    return (
      <div 
        className="relative" 
        ref={el => dropdownRefs.current[group.id] = el}
      >
        <button
        onClick={(e) => {
            e.stopPropagation();   // IMPORTANT
            setOpenDropdown(isOpen ? null : group.id);
          }}
          className={`group flex items-center space-x-2 px-3 py-2 rounded-xl transition-all duration-300 ${
            active 
              ? 'bg-linear-to-r from-blue-50 to-indigo-50 text-blue-700' 
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <IconComponent className={`h-4 w-4 transition-transform duration-300 ${active ? 'scale-110' : 'group-hover:scale-110'}`} />
          <span className="text-sm font-medium whitespace-nowrap">{group.label}</span>
          <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div className={`absolute ${isMobile ? 'left-0' : 'left-0'} mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 animate-fadeIn`}>
            <div className="px-3 py-2 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{group.label}</p>
            </div>
            <div className="py-2 space-y-1">
              {group.items.map((item) => (
                <NavLink key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 z-50 shadow-sm">
        {/* Main Navbar */}
        <div className="flex items-center justify-between h-16 px-2 lg:px-4 ">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-1">
            <Link to={`/${user?.role}`} className="flex items-center space-x-3 group">
              <div className="w-10 h-10 bg-linear-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 transition-transform duration-300 group-hover:scale-105">
                <Hotel className="h-5 w-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold bg-linear-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">HôtelConnect</h1>
              </div>
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors duration-200"
            >
              <Menu className="h-5 w-5 text-gray-600" />
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1 flex-1 max-w-4xl mx-4">
            {visibleGroups.map((group) => (
              <NavGroup key={group.id} group={group} />
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center space-x-1 mr-2">
            {/* Search Button */}
            <button
              onClick={() => setShowSearchModal(true)}
              className="p-2.5 rounded-xl hover:bg-gray-100 transition-all duration-200 group"
              title="Rechercher"
            >
              <Search className="h-5 w-5 text-gray-600 group-hover:text-gray-900 transition-colors" />
            </button>

            {/* Message Bell */}
            {user?.role === 'hotel' && <MessageBell />}

            {/* Notification Bell */}
            <NotificationBell />

            {/* User Menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-2 p-1 rounded-xl hover:bg-gray-100 transition-all duration-200"
              >
                <div className="w-9 h-9 bg-linear-to-br from-blue-600 via-purple-600 to-teal-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30 ring-2 ring-white">
                  <span className="text-white text-xs font-bold">
                    {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
                  </span>
                </div>
                <ChevronDown className={`h-4 w-4 text-gray-600 hidden sm:block transition-transform duration-300 ${showUserMenu ? 'rotate-180' : ''}`} />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-fadeIn">
                  {/* User Info Header */}
                  <div className="bg-linear-to-br from-blue-50 to-indigo-50 px-5 py-4 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-linear-to-br from-blue-600 via-purple-600 to-teal-600 rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-white text-sm font-bold">
                          {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{user?.prenom} {user?.nom}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{user?.email}</p>
                      </div>
                    </div>
                    <span className="inline-block px-3 py-1 text-xs bg-white/80 text-blue-700 rounded-full capitalize mt-3 font-medium shadow-sm">
                      {user?.role}
                    </span>
                  </div>

                  {/* Menu Items */}
                  <div className="py-2">
                    <button className="w-full flex items-center space-x-3 px-5 py-3 text-gray-700 hover:bg-gray-50 transition-colors duration-200">
                      <User className="h-4 w-4" />
                      <span className="text-sm font-medium">Mon Profil</span>
                    </button>
                    <button className="w-full flex items-center space-x-3 px-5 py-3 text-gray-700 hover:bg-gray-50 transition-colors duration-200">
                      <Settings className="h-4 w-4" />
                      <span className="text-sm font-medium">Paramètres</span>
                    </button>
                    <button className="w-full flex items-center space-x-3 px-5 py-3 text-gray-700 hover:bg-gray-50 transition-colors duration-200">
                      <HelpCircle className="h-4 w-4" />
                      <span className="text-sm font-medium">Aide</span>
                    </button>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-gray-100 py-2">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-3 px-5 py-3 text-red-600 hover:bg-red-50 transition-colors duration-200"
                    >
                      <LogOut className="h-4 w-4" />
                      <span className="text-sm font-medium">Déconnexion</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Menu */}
      {showMobileMenu && (
        <div className="lg:hidden fixed inset-0 z-40 pt-16">
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300" 
            onClick={() => setShowMobileMenu(false)} 
          />
          <div className="relative bg-white w-80 h-full shadow-2xl overflow-y-auto animate-slideInLeft">
            <nav className="p-4 space-y-1">
              {menuGroups.map((group) => (
                <div key={group.id}>
                  {group.type === 'single' ? (
                    <NavLink item={group} />
                  ) : (
                    <div className="space-y-1">
                      <div className="px-3 py-2 border-b border-gray-100 mb-2">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center space-x-2">
                          <group.icon className="h-3.5 w-3.5" />
                          <span>{group.label}</span>
                        </p>
                      </div>
                      {group.items.map((item) => (
                        <NavLink key={item.id} item={item}  />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Search Modal */}
      <SearchModal isOpen={showSearchModal} onClose={() => setShowSearchModal(false)} />

      {/* Add custom animations to your CSS */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInLeft {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }

        .animate-slideInLeft {
          animation: slideInLeft 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default TopNavbar;
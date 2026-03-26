import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, Search, Settings, User, LogOut, Moon, Sun, ChevronDown, Menu, X, MessageSquare, CircleHelp as HelpCircle } from 'lucide-react';
import NotificationBell from '../../pages/hotel/NotificationManagement/components/NotificationBell';
import MessageBell from '../../pages/hotel/MessageManagement/components/MessageBell'; // ✅ NOUVEAU
import { useAuth } from '../../hooks/useAuth';

const TopNavbar = ({ onSidebarToggle, sidebarCollapsed, isMobile }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const userMenuRef = useRef(null);

  // Fermer les menus quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = () => {
    const path = location.pathname;
    const titles = {
      [`/${user?.role}`]: 'Tableau de bord',
      '/hotel/info': 'Informations Hôtel',
      '/hotel/rooms': 'Gestion des Chambres',
      '/hotel/reservations': 'Réservations',
      '/hotel/payments': 'Paiements',
      '/hotel/invoices': 'Factures',
      '/hotel/statistics': 'Statistiques',
      '/hotel/config': 'Configuration',
      '/hotel/notifications': 'Notifications',
      '/hotel/messages': 'Messages', // ✅ NOUVEAU
      '/agency/catalog': 'Catalogue Hôtels',
      '/agency/bookings': 'Réservations',
      '/agency/clients': 'Clients',
      '/admin/users': 'Gestion Utilisateurs',
      '/admin/hotels': 'Gestion Hôtels',
      '/admin/agencies': 'Gestion Agences',
      '/admin/analytics': 'Analytics',
      '/admin/settings': 'Paramètres Système', 
    };
    return titles[path] || 'HôtelConnect';
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Implémenter la logique de recherche
    }
  };

  return (
    <header className="fixed top-0 right-0 bg-white/95 backdrop-blur-md border-b border-gray-200 z-30 transition-all duration-300"
            style={{ left: isMobile ? '0' : (sidebarCollapsed ? '84px' : '256px') }}>
      <div className="flex items-center justify-between h-16 px-6">
        {/* Left Section */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onSidebarToggle}
            className={`p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 ${
              isMobile ? 'block' : 'hidden'
            }`}
          >
            {sidebarCollapsed ? (
              <Menu className="h-5 w-5 text-gray-600" />
            ) : (
              <X className="h-5 w-5 text-gray-600" />
            )}
          </button>
          
          <div>
            <h1 className="text-xl font-bold text-gray-900">{getPageTitle()}</h1>
            <p className="text-sm text-gray-500">
              {new Date().toLocaleDateString('fr-FR', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>

        {/* Center Section - Search */}
        <div className={`flex-1 max-w-md mx-8 ${isMobile ? 'hidden' : 'flex'}`}>
          <form onSubmit={handleSearch} className="w-full">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher réservations, clients, chambres..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </form>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* Quick Actions */}
          <div className={`items-center space-x-2 ${isMobile ? 'hidden' : 'flex'}`}>
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 relative group"
            >
              {darkMode ? (
                <Sun className="h-5 w-5 text-gray-600" />
              ) : (
                <Moon className="h-5 w-5 text-gray-600" />
              )}
              <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                {darkMode ? 'Mode clair' : 'Mode sombre'}
              </span>
            </button>
          </div>

          {/* ✅ NOUVEAU : Message Bell */}
          {user?.role === 'hotel' && (
            <MessageBell />
          )}

          {/* Notifications Bell */}
          <NotificationBell /> 

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-teal-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">
                  {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
                </span>
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-gray-900">
                  {user?.prenom} {user?.nom}
                </p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-gray-600" />
            </button>

            {/* User Dropdown */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                <div className="px-4 py-3 border-b border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-teal-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold">
                        {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {user?.prenom} {user?.nom}
                      </p>
                      <p className="text-sm text-gray-500">{user?.email}</p>
                      <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full capitalize mt-1">
                        {user?.role}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="py-2">
                  <button className="w-full flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors duration-200">
                    <User className="h-4 w-4" />
                    <span className="text-sm">Mon Profil</span>
                  </button>
                  
                  <button className="w-full flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors duration-200">
                    <Settings className="h-4 w-4" />
                    <span className="text-sm">Paramètres</span>
                  </button>
                  
                  {/* ✅ AMÉLIORATION : Lien vers Messages */}
                  {user?.role === 'hotel' && (
                    <button 
                      onClick={() => {
                        navigate('/hotel/messages');
                        setShowUserMenu(false);
                      }}
                      className="w-full flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span className="text-sm">Messages</span>
                    </button>
                  )}
                  
                  <button className="w-full flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors duration-200">
                    <HelpCircle className="h-4 w-4" />
                    <span className="text-sm">Aide</span>
                  </button>
                </div>

                <div className="border-t border-gray-200 py-2">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors duration-200"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="text-sm">Déconnexion</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopNavbar;
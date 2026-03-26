import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Clock, TrendingUp, ArrowRight, Calendar, Users, Hotel, FileText, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const SearchModal = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  // Popular searches suggestions based on role
  const getPopularSearches = () => {
    if (user?.role === 'hotel') {
      return [
        { id: 1, text: 'Réservations du jour', icon: Calendar, path: '/hotel/reservations?filter=today' },
        { id: 2, text: 'Chambres disponibles', icon: Hotel, path: '/hotel/rooms?status=available' },
        { id: 3, text: 'Paiements en attente', icon: CreditCard, path: '/hotel/paiements?status=pending' },
        { id: 4, text: 'Messages non lus', icon: FileText, path: '/hotel/messages?unread=true' },
      ];
    }
    
    if (user?.role === 'agence') {
      return [
        { id: 1, text: 'Recherche hôtels', icon: Search, path: '/agence/hotel-search' },
        { id: 2, text: 'Liste clients', icon: Users, path: '/agence/clients' },
        { id: 3, text: 'Factures récentes', icon: FileText, path: '/agence/factures' },
      ];
    }

    if (user?.role === 'admin') {
      return [
        { id: 1, text: 'Utilisateurs', icon: Users, path: '/admin/users' },
        { id: 2, text: 'Hôtels', icon: Hotel, path: '/admin/hotels' },
        { id: 3, text: 'Analytics', icon: TrendingUp, path: '/admin/analytics' },
      ];
    }

    return [];
  };

  const popularSearches = getPopularSearches();

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Close on ESC key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Simulate search (replace with your actual search logic)
  useEffect(() => {
    if (searchQuery.trim()) {
      setIsSearching(true);
      const timer = setTimeout(() => {
        // Simulate search results
        const mockResults = [
          { id: 1, title: 'Réservation #1234', type: 'Réservation', path: '/hotel/reservations/1234' },
          { id: 2, title: 'Chambre 101', type: 'Chambre', path: '/hotel/rooms/101' },
          { id: 3, title: 'Client Jean Dupont', type: 'Client', path: '/hotel/clients/1' },
        ].filter(item => 
          item.title.toLowerCase().includes(searchQuery.toLowerCase())
        );
        
        setSearchResults(mockResults);
        setIsSearching(false);
      }, 300);

      return () => clearTimeout(timer);
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  }, [searchQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Add to recent searches
      const newSearch = {
        id: Date.now(),
        text: searchQuery,
        timestamp: new Date().toISOString()
      };
      setRecentSearches(prev => [newSearch, ...prev.slice(0, 4)]);
      
      // Perform search or navigate
      console.log('Searching for:', searchQuery);
    }
  };

  const handleResultClick = (path) => {
    navigate(path);
    onClose();
  };

  const handleQuickSearch = (path) => {
    navigate(path);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-md animate-fadeIn"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-scaleIn">
        {/* Header with Search Input */}
        <div className="relative border-b border-gray-100">
          <div className="flex items-center px-6 py-4">
            <Search className="h-5 w-5 text-gray-400 flex-shrink-0" />
            <form onSubmit={handleSearch} className="flex-1 mx-4">
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher des réservations, clients, chambres..."
                className="w-full text-lg text-gray-900 placeholder-gray-400 bg-transparent border-none focus:outline-none"
              />
            </form>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
            >
              <X className="h-5 w-5 text-gray-400" />
            </button>
          </div>

          {/* Loading indicator */}
          {isSearching && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 animate-shimmer" />
          )}
        </div>

        {/* Content */}
        <div className="max-h-[60vh] overflow-y-auto">
          {searchQuery.trim() ? (
            // Search Results
            <div className="p-4">
              {searchResults.length > 0 ? (
                <div className="space-y-2">
                  {searchResults.map((result) => (
                    <button
                      key={result.id}
                      onClick={() => handleResultClick(result.path)}
                      className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-all duration-200 group"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl flex items-center justify-center">
                          <Search className="h-4 w-4 text-blue-600" />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-medium text-gray-900">{result.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{result.type}</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 transition-all duration-200" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="h-7 w-7 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-500">Aucun résultat trouvé pour "{searchQuery}"</p>
                  <p className="text-xs text-gray-400 mt-1">Essayez avec d'autres mots-clés</p>
                </div>
              )}
            </div>
          ) : (
            // Default View: Recent & Popular Searches
            <div className="p-4 space-y-6">
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center space-x-2 px-2 mb-3">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      Recherches récentes
                    </h3>
                  </div>
                  <div className="space-y-1">
                    {recentSearches.map((search) => (
                      <button
                        key={search.id}
                        onClick={() => setSearchQuery(search.text)}
                        className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors duration-200 group"
                      >
                        <div className="flex items-center space-x-3">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-700">{search.text}</span>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Searches */}
              <div>
                <div className="flex items-center space-x-2 px-2 mb-3">
                  <TrendingUp className="h-4 w-4 text-gray-400" />
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Accès rapides
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {popularSearches.map((search) => (
                    <button
                      key={search.id}
                      onClick={() => handleQuickSearch(search.path)}
                      className="group flex flex-col items-start p-4 bg-gradient-to-br from-gray-50 to-gray-100/50 hover:from-blue-50 hover:to-indigo-50 rounded-2xl transition-all duration-300 hover:shadow-md hover:scale-[1.02]"
                    >
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:shadow-md transition-shadow duration-300">
                        <search.icon className="h-5 w-5 text-blue-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-900 group-hover:text-blue-700 transition-colors duration-200">
                        {search.text}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Keyboard Shortcuts */}
              <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center justify-center space-x-6 text-xs text-gray-400">
                  <div className="flex items-center space-x-1.5">
                    <kbd className="px-2 py-1 bg-gray-100 rounded text-gray-600 font-mono">↵</kbd>
                    <span>Rechercher</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <kbd className="px-2 py-1 bg-gray-100 rounded text-gray-600 font-mono">ESC</kbd>
                    <span>Fermer</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(-20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(400%);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }

        .animate-scaleIn {
          animation: scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .animate-shimmer {
          animation: shimmer 1s infinite;
        }

        /* Scrollbar styling */
        .max-h-\[60vh\]::-webkit-scrollbar {
          width: 8px;
        }

        .max-h-\[60vh\]::-webkit-scrollbar-track {
          background: transparent;
        }

        .max-h-\[60vh\]::-webkit-scrollbar-thumb {
          background: #e5e7eb;
          border-radius: 4px;
        }

        .max-h-\[60vh\]::-webkit-scrollbar-thumb:hover {
          background: #d1d5db;
        }
      `}</style>
    </div>
  );
};

export default SearchModal;
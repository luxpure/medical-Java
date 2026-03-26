import React, { useState } from 'react';
import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TopNavbar from '../components/TopNavbar';

const DashboardLayout = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Détecter si on est sur mobile
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768; // md breakpoint
      setIsMobile(mobile);
      
      // Auto-collapse sur mobile
      if (mobile) {
        setSidebarCollapsed(true);
      }
    };

    // Vérifier au chargement
    checkMobile();

    // Écouter les changements de taille d'écran
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  const handleSidebarToggle = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleSidebarClose = () => {
    if (isMobile) {
      setSidebarCollapsed(true);
    }
  };
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar 
        isCollapsed={sidebarCollapsed} 
        onToggle={handleSidebarToggle}
        onClose={handleSidebarClose}
        isMobile={isMobile}
      />
      
      {/* Top Navbar */}
      <TopNavbar 
        onSidebarToggle={handleSidebarToggle}
        sidebarCollapsed={sidebarCollapsed}
        isMobile={isMobile}
      />
      
      {/* Main Content */}
      <main 
        className={`transition-all duration-300 pt-16 ${
          isMobile ? 'ml-0' : sidebarCollapsed ? 'ml-16' : 'ml-64'
        }`}
        style={{ 
          marginLeft: isMobile ? '0' : (sidebarCollapsed ? '100px' : '256px'),
          minHeight: 'calc(100vh - 64px)'
        }}
      >
        <div className="p-6">
          {children || <Outlet />}
        </div>
      </main>
      
      {/* Overlay pour mobile quand sidebar ouverte */}
      {isMobile && !sidebarCollapsed && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={handleSidebarClose}
        />
      )}
    </div>
  );
};

export default DashboardLayout;
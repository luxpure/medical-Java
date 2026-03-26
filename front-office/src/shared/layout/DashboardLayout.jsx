import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import TopNavbar from '../components/TopNavbar';

const DashboardLayout = ({ children }) => {
  const [isMobile, setIsMobile] = useState(false);

  // Détecter la taille de l'écran
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024); // lg breakpoint
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      {/* Top Navbar avec navigation intégrée */}
      <TopNavbar isMobile={isMobile} />
      
      {/* Main Content - Responsive & Full Width */}
      <main className="pt-8 md:pt-12 min-h-screen">
        {/* Container responsive avec padding adaptatif */}
        <div className="w-full max-w-450 mx-auto px-3 sm:px-4 md:px-4 lg:px-4 py-4 sm:py-6">
          <div className="w-full">
            {children || <Outlet />}
          </div>
        </div>
      </main>

      {/* Footer optionnel */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-450 mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-2 sm:space-y-0">
            <p className="text-xs sm:text-sm text-gray-500 text-center sm:text-left">
              © 2025 HôtelConnect. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default DashboardLayout;
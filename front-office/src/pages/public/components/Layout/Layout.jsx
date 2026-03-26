// src/components/Layout/Layout.jsx
import React from 'react';
import HeaderBookingEngine from './Header';
import FooterBookingEngine from './Footer';

const Layout = ({ children, hotelData }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* On passe hotelData une seule fois ici */}
      <HeaderBookingEngine hotelData={hotelData} />
      
      {/* flex-grow permet au footer de rester en bas même si la page est courte */}
      <main className="flex-grow">
        {children}
      </main>
      
      <FooterBookingEngine hotelData={hotelData} />
    </div>
  );
};

export default Layout;
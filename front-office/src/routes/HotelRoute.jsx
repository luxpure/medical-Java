import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useHotel } from '../hooks/useHotel';

const HotelRoute = ({ children, requireCompletion = true }) => {
  const { user, loading: authLoading } = useAuth();
  const { hotel, loading: hotelLoading } = useHotel();

  // 🔥 Chargement en cours
  if (authLoading || hotelLoading) {
    return <div className="flex justify-center items-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>;
  }

  // 🔥 Vérification du rôle utilisateur
  if (!user || user.role !== 'hotel') {
    return <Navigate to="/" replace />;
  }

  // 🔥 Vérification de la complétion du profil hotel
  if (requireCompletion && !hotel) {
    return <Navigate to="/hotel/complete-info" replace />;
  }

  // 🔥 Empêcher l'accès à complete-info si déjà complété
  if (!requireCompletion && hotel) {
    return <Navigate to="/hotel" replace />;
  }

  return children;
};

export default HotelRoute;
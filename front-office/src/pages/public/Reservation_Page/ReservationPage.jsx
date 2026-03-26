// src/pages/ReservationPage/ReservationPage.jsx
import { useParams } from 'react-router-dom';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useReservationData } from './hooks/useReservationData';
import { useHotelBooking } from '../HotelBookingEngine/hooks/useHotelBooking';
import Layout from '../components/Layout/Layout';
import BookingWizard from './components/BookingWizard';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';

// Initialiser Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

/**
 * Page principale de réservation
 * Gère le chargement des données et affiche le wizard de réservation
 */
const ReservationPage = () => {
  const {
    searchParams,
    selectedRoom,
    hotel,
    loading,
    error,
    handleClose,
    handleRetry
  } = useReservationData();
  const slug = searchParams?.hotel_slug;
  const { hotelData } = useHotelBooking(slug);
  if (loading || !searchParams) {
    return <LoadingState />;
  }
  // État d'erreur
  if (error) {
    return (
      <ErrorState 
        error={error}
        onRetry={handleRetry}
        onClose={handleClose}
      />
    );
  }

  // Vérification des données
  if (!searchParams || !selectedRoom || !hotel) {
    return (
      <ErrorState 
        error="Données manquantes pour démarrer la réservation"
        onClose={handleClose}
      />
    );
  }

  // Render principal avec Stripe Elements
  return (
    <Layout hotelData={hotelData}>
    <Elements stripe={stripePromise}>
      <BookingWizard
        searchParams={searchParams}
        selectedRoom={selectedRoom}
        hotel={hotel}
        onClose={handleClose}
      />
    </Elements>
    </Layout>
  );
};

export default ReservationPage;

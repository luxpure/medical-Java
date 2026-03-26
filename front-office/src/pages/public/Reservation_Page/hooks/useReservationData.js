// src/pages/ReservationPage/hooks/useReservationData.js
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookingEngineAPI } from '../../../../api/public/BookingEngine.api';

/**
 * Hook pour charger les données de réservation depuis l'URL
 */
export const useReservationData = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [searchParams, setSearchParams] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadReservationData = async () => {
    try {
      setLoading(true);
      setError(null);

      // 1️⃣ Extraire les paramètres de l'URL
      const urlParams = new URLSearchParams(location.search);
      
      const params = {
        check_in: urlParams.get('check_in'),
        check_out: urlParams.get('check_out'),
        adults: parseInt(urlParams.get('adults')) || 1,
        children: parseInt(urlParams.get('children')) || 0,
        room_id: urlParams.get('room_id'),
        destination: urlParams.get('destination') || 'Hôtel',
        hotel_id: urlParams.get('hotel_id'),
        hotel_slug: urlParams.get('hotel_slug')
      };
      // 2️⃣ Validation des paramètres
      if (!params.room_id) {
        throw new Error('ID de chambre manquant');
      }

      if (!params.hotel_slug) {
        throw new Error('Slug de l\'hôtel manquant');
      }

      if (!params.check_in || !params.check_out) {
        throw new Error('Dates de séjour manquantes');
      }

      setSearchParams(params);

      const apiResponse = await BookingEngineAPI.getHotelDetails(
        params.hotel_slug, 
        { 
          check_in: params.check_in, 
          check_out: params.check_out,
          adults: params.adults,
          children: params.children
        }
      );

      const hotelData = apiResponse.data.hotel;
      const availableRooms = apiResponse.data?.available_chambres;

      if (!hotelData) {
        throw new Error('Aucune donnée d\'hôtel reçue');
      }

      if (!availableRooms || !Array.isArray(availableRooms)) {
        throw new Error('Aucune chambre disponible');
      }

      // 4️⃣ Trouver la chambre sélectionnée
      const roomDetails = availableRooms.find(chambre => 
        chambre.chambre_id?.toString() === params.room_id ||
        chambre.id?.toString() === params.room_id
      );

      if (!roomDetails) {
        throw new Error('Chambre sélectionnée non trouvée');
      }

      setSelectedRoom(roomDetails);
      setHotel(hotelData);
      
    } catch (err) {
      console.error('❌ Erreur chargement:', err);
      setError(err.message || 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservationData();
  }, [location]);

  const handleClose = () => {
    if (hotel?.slug) {
      navigate(`/hotels/${hotel.slug}`);
    } else {
      navigate(-1);
    }
  };

  const handleRetry = () => {
    loadReservationData();
  };

  return {
    searchParams,
    selectedRoom,
    hotel,
    loading,
    error,
    handleClose,
    handleRetry
  };
};

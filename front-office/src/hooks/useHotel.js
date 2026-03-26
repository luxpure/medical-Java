import { useState, useEffect } from 'react';
import { hotelInfoApi } from '../api/hotel/hotelInfo.api';

export const useHotel = () => {
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHotel = async () => {
      try {
        setLoading(true);
        const response = await hotelInfoApi.getHotelInfo();
        setHotel(response.data.hotel);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur de chargement');
        setHotel(null);
      } finally {
        setLoading(false);
      }
    };

    fetchHotel();
  }, []);

  return { hotel, loading, error };
};
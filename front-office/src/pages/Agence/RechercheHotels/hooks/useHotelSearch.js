import { useState, useCallback } from 'react';
import { BookingEngineAPI } from '../../../../api/Agence/BookingEngine.api';

export const useHotelSearch = () => {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchParams, setSearchParams] = useState(null);

  const searchHotels = useCallback(async (searchData) => {
    try {
      setLoading(true);
      setError(null);
      
      // ✅ Sauvegarder les paramètres de recherche
      localStorage.setItem('lastHotelSearch', JSON.stringify(searchData));
      
      const response = await BookingEngineAPI.searchHotels(searchData);
      
      if (response.success) {
        setHotels(response.data.hotels || []);
        setSearchParams(searchData);
      } else {
        setError(response.message || 'Erreur lors de la recherche');
        setHotels([]);
      }
    } catch (err) {
      console.error('Erreur recherche hôtels:', err);
      setError('Erreur serveur, veuillez réessayer');
      setHotels([]);
    } finally {
      setLoading(false);
    }
  }, []);
  return {
    hotels,
    loading,
    error,
    searchHotels,
    searchParams,
    setHotels
  };
};
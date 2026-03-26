import { useState, useEffect, useCallback } from 'react';
import { reportsApi } from '../../../../api/hotel/reports.api';

export const useRecentActivity = (limit = 3) => {
  const [recentReservations, setRecentReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecentActivity = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Appel à votre API pour les réservations récentes
      const response = await reportsApi.getRecentReservations({limit});
      
      if (response.success && response.data) {
        setRecentReservations(response.data.reservations || []);
      } else {
        throw new Error(response.message || 'Erreur lors du chargement des réservations récentes');
      }

    } catch (err) {
      console.error('Erreur lors du chargement des activités récentes:', err);
      setError(err.message);
      setRecentReservations([]);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchRecentActivity();
  }, [fetchRecentActivity]);

  return {
    recentReservations,
    loading,
    error,
    refetch: fetchRecentActivity
  };
};
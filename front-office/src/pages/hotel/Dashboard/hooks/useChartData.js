import { useState, useEffect, useCallback } from 'react';
import { reportsApi } from '../../../../api/hotel/reports.api';

export const useChartData = (selectedPeriod = 'mois', dateRange = null) => {
  const [chartData, setChartData] = useState({
    occupationData: [],
    channelData: [],
    roomTypeData: [] // NOUVEAU
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchChartData = useCallback(async (period = selectedPeriod, range = dateRange) => {
    setLoading(true);
    setError(null);

    try {
      const params = {};
      if (period && period !== 'custom') {
        params.preset = period;
      } else if (range && range.startDate && range.endDate) {
        params.start = range.startDate;
        params.end = range.endDate;
      }

      const response = await reportsApi.getChartsData(params);
      
      if (response.success && response.data) {
        setChartData({
          occupationData: response.data.charts.occupationRevenue || [],
          channelData: response.data.charts.bookingChannels || [],
          roomTypeData: response.data.charts.roomTypePerformance || [] // NOUVEAU
        });
      } else {
        throw new Error(response.message || 'Erreur lors du chargement des graphiques');
      }

    } catch (err) {
      console.error('Erreur lors du chargement des données graphiques:', err);
      setError(err.message);
      
      // Fallback avec données vides
      setChartData({
        occupationData: [],
        channelData: [],
        roomTypeData: []
      });
    } finally {
      setLoading(false);
    }
  }, [selectedPeriod, dateRange]);

  useEffect(() => {
    fetchChartData();
  }, [fetchChartData]);

  return {
    chartData,
    loading,
    error,
    refetch: fetchChartData
  };
};
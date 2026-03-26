import { useState, useEffect, useCallback } from 'react';
import { reportsApi } from '../../../../api/hotel/reports.api';

export const useKPIData = (selectedPeriod = 'mois', dateRange = null) => {
  const [kpiData, setKpiData] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Fonction pour mapper les données API vers le format frontend
  const mapApiDataToKPIs = useCallback((apiData) => {
    if (!apiData || !apiData.stats) return {};
    
    const stats = apiData.stats;

    // Fonction utilitaire pour calculer le changement et trend
    const calculateChangeAndTrend = (current, previous) => {
      if (previous === undefined || previous === null || previous === 0) {
        return { change: 0, trend: 'up' };
      }
      
      const change = ((current - previous) / previous) * 100;
      const roundedChange = Math.round(change * 100) / 100; // 2 décimales
      
      return {
        change: roundedChange,
        trend: change >= 0 ? 'up' : 'down'
      };
    };

    return {
      // KPIs principaux
      occupationRate: { 
        value: stats.occupancyRate?.value || 0,
        ...calculateChangeAndTrend(
          stats.occupancyRate?.value || 0, 
          stats.occupancyRate?.previous
        )
      },
      monthlyRevenue: { 
        value: stats.totalRevenue?.value || 0,
        ...calculateChangeAndTrend(
          stats.totalRevenue?.value || 0,
          stats.totalRevenue?.previous
        )
      },
      totalReservations: { 
        value: stats.totalReservations?.value || 0,
        ...calculateChangeAndTrend(
          stats.totalReservations?.value || 0,
          stats.totalReservations?.previous
        )
      },
      availableRooms: { 
        value: stats.availableRooms?.value || 0,
        total: stats.totalRooms || 0,
        ...calculateChangeAndTrend(
          stats.availableRooms?.value || 0,
          stats.availableRooms?.previous
        )
      },
      
      // KPIs secondaires
      averageRate: { 
        value: stats.avgReservation?.value || 0,
        ...calculateChangeAndTrend(
          stats.avgReservation?.value || 0,
          stats.avgReservation?.previous
        )
      },
      revpar: { 
        value: stats.revpar?.value || 0,
        ...calculateChangeAndTrend(
          stats.revpar?.value || 0,
          stats.revpar?.previous
        )
      },
      cancellationRate: { 
        value: stats.cancellationRate?.value || 0,
        ...calculateChangeAndTrend(
          stats.cancellationRate?.value || 0,
          stats.cancellationRate?.previous
        )
      },
      customerSatisfaction: { 
        value: 4.6,
        change: 0.3,
        trend: 'up' 
      }
    };
  }, []);

  // Fonction pour construire les paramètres de requête
  const buildRequestParams = useCallback((period, range) => {
    const params = {};
    
    if (period && period !== 'custom') {
      params.preset = period;
    } else if (range && range.startDate && range.endDate) {
      params.start = range.startDate;
      params.end = range.endDate;
    }
    
    return params;
  }, []);

  // Fonction pour récupérer les données depuis l'API
  const fetchData = useCallback(async (isRefresh = false, period = selectedPeriod, range = dateRange) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    
    setError(null);

    try {
      // Construire les paramètres
      const params = buildRequestParams(period, range);
      
      // Appel à votre API existante
      const response = await reportsApi.getSummary(params);
      if (response.success && response.data) {
        const mappedData = mapApiDataToKPIs(response.data);
       
        setKpiData(mappedData);
      } else {
        throw new Error(response.message || 'Erreur lors du chargement des données');
      }
      
    } catch (err) {
      console.error('Erreur lors du chargement des données KPI:', err);
      setError(err.message || 'Erreur de connexion');
      
      // Données de fallback pour éviter l'interface vide
      setKpiData({
        occupationRate: { value: 0, change: 0, trend: 'down' },
        monthlyRevenue: { value: 0, change: 0, trend: 'down' },
        totalReservations: { value: 0, change: 0, trend: 'down' },
        availableRooms: { value: 0, total: 0, change: 0, trend: 'down' },
        averageRate: { value: 0, change: 0, trend: 'down' },
        revpar: { value: 0, change: 0, trend: 'down' },
        cancellationRate: { value: 0, change: 0, trend: 'down' },
        customerSatisfaction: { value: 0, change: 0, trend: 'down' }
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedPeriod, dateRange, buildRequestParams, mapApiDataToKPIs]);

  // Rafraîchissement manuel
  const refreshData = useCallback(async () => {
    await fetchData(true);
  }, [fetchData]);

  // Chargement initial et quand la période/date change
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    kpiData,
    loading,
    refreshing,
    error,
    refreshData,
    refetch: fetchData
  };
};
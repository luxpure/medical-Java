import { useQuery } from '@tanstack/react-query';
import { hotelInfoApi } from '../../../../../api/hotel/hotelInfo.api';
import { QUERY_KEYS, OPTIMISTIC_CONFIG } from './constants';

export const useHotelQueries = () => {
  // ✅ QUERY : Informations de l'hôtel
  const hotelInfoQuery = useQuery({
    queryKey: QUERY_KEYS.HOTEL_INFO,
    queryFn: async () => {
      const response = await hotelInfoApi.getHotelInfo();
      if (!response?.data?.hotel) {
        throw new Error('Aucun hôtel trouvé');
      }
      return response.data.hotel;
    },
    ...OPTIMISTIC_CONFIG,
    retry: 2
  });

  // ✅ QUERY : Options (équipements & services)
  const optionsQuery = useQuery({
    queryKey: QUERY_KEYS.HOTEL_OPTIONS,
    queryFn: async () => {
      const [equipResponse, serviceResponse] = await Promise.all([
        hotelInfoApi.getEquipements(),
        hotelInfoApi.getServices()
      ]);
      
      return {
        equipements: equipResponse?.data?.equipements || [],
        services: serviceResponse?.data?.services || []
      };
    },
    staleTime: 30 * 60 * 1000,
  });

  // ✅ QUERY : Statistiques de complétion
  const completionStatsQuery = useQuery({
    queryKey: QUERY_KEYS.COMPLETION_STATS,
    queryFn: async () => {
      const response = await hotelInfoApi.getCompletionStats();
      return response?.data || {};
    },
    enabled: !!hotelInfoQuery.data,
    staleTime: 5 * 60 * 1000,
  });

  return {
    hotelInfoQuery,
    optionsQuery,
    completionStatsQuery
  };
};
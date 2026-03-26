import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { agenceApi } from '../../../../api/Agence/agence.api';
import { useCallback, use } from 'react';

export const useAgencyInfo = () => {
  const queryClient = useQueryClient();

  // Query optimisée avec use
  const agencyQuery = useQuery({
    queryKey: ['agency', 'info'],
    queryFn: () => agenceApi.getAgenceInfo(),
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: 2,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Utilisation de use() pour unwrap les données
  const { data: agencyData, isLoading, error, isError, isSuccess, refetch } = agencyQuery;

  // Mutation optimisée pour la mise à jour
  const updateMutation = useMutation({
    mutationFn: (data) => agenceApi.updateAgenceInfo(data),
    onMutate: async (newData) => {
      // Annuler les requêtes en cours
      await queryClient.cancelQueries({ queryKey: ['agency', 'info'] });

      // Snapshot des données précédentes
      const previousData = queryClient.getQueryData(['agency', 'info']);

      // Optimistic update
      queryClient.setQueryData(['agency', 'info'], (old) => ({
        ...old,
        ...newData
      }));

      return { previousData };
    },
    onError: (err, newData, context) => {
      // Rollback en cas d'erreur
      queryClient.setQueryData(['agency', 'info'], context.previousData);
    },
    onSettled: () => {
      // Invalider pour rafraîchir
      queryClient.invalidateQueries({ queryKey: ['agency', 'info'] });
    },
  });

  const refreshAgencyData = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    agencyData: agencyData || {},
    isLoading,
    isError,
    error,
    isSuccess,
    isRefreshing: updateMutation.isPending,
    refetch,
    refreshAgencyData,
    updateAgency: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
  };
};

// Constantes exportées
export const agencyTypes = [
  { value: 'tour_operator', label: 'Tour Operator' },
  { value: 'agence_detaillant', label: 'Agence Détaillant' },
  { value: 'OTA', label: 'OTA (Online Travel Agency)' },
  { value: 'DMC', label: 'DMC (Destination Management Company)' }
];

export const statusConfig = {
  en_attente: { 
    label: 'En attente', 
    color: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
    icon: '⏳'
  },
  valide: { 
    label: 'Validée', 
    color: 'bg-green-100 text-green-800 border border-green-200',
    icon: '✅'
  },
  rejete: { 
    label: 'Rejetée', 
    color: 'bg-red-100 text-red-800 border border-red-200',
    icon: '❌'
  },
  suspendu: { 
    label: 'Suspendue', 
    color: 'bg-orange-100 text-orange-800 border border-orange-200',
    icon: '⏸️'
  }
};
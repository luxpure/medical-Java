// hooks/useApiMutation.js
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

/**
 * Hook personnalisé pour les mutations API avec gestion automatique :
 * - Cache invalidation
 * - Messages de succès/erreur
 * - Callbacks personnalisés
 * 
 * @param {Object} options - Configuration de la mutation
 * @param {Function} options.mutationFn - Fonction de mutation
 * @param {String} options.successMessage - Message de succès
 * @param {String} options.errorMessage - Message d'erreur par défaut
 * @param {Array} options.invalidateQueries - Queries à invalider
 * @param {Function} options.onSuccess - Callback de succès
 * @param {Function} options.onError - Callback d'erreur
 * @param {Boolean} options.showSuccessToast - Afficher le toast de succès (default: true)
 * @param {Boolean} options.showErrorToast - Afficher le toast d'erreur (default: true)
 */
export const useApiMutation = (options = {}) => {
  const {
    mutationFn,
    successMessage,
    errorMessage,
    invalidateQueries = [],
    onSuccess,
    onError,
    showSuccessToast = true,
    showErrorToast = true
  } = options;

  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    
    onSuccess: (data, variables, context) => {
      // ✅ Invalider les caches
      if (invalidateQueries.length > 0) {
        invalidateQueries.forEach(queryKey => {
          queryClient.invalidateQueries({ queryKey });
        });
      }

      // ✅ Afficher le message de succès
      if (showSuccessToast && successMessage) {
        toast.success(successMessage, {
          position: "top-right",
          autoClose: 3000,
        });
      }

      // ✅ Callback personnalisé
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
    },
    
    onError: (error, variables, context) => {
      // ❌ Extraire le message d'erreur
      const message = 
        error.response?.data?.message || 
        error.response?.data?.error ||
        error.message ||
        errorMessage || 
        "Une erreur s'est produite";
      
      // ❌ Afficher le message d'erreur
      if (showErrorToast) {
        toast.error(message, {
          position: "top-right",
          autoClose: 4000,
        });
      }

      // ❌ Log l'erreur en développement
      if (import.meta.env.DEV) {
        console.error('❌ Mutation Error:', {
          message,
          error,
          variables,
          context
        });
      }

      // ❌ Callback personnalisé
      if (onError) {
        onError(error, variables, context);
      }
    },
    
    // Configuration supplémentaire
    retry: false, // Pas de retry automatique
    networkMode: 'online', // Seulement en ligne
  });
};

/**
 * Hook pour mutation avec optimistic update
 */
export const useOptimisticMutation = (options = {}) => {
  const {
    mutationFn,
    queryKey,
    updater,
    ...rest
  } = options;

  const queryClient = useQueryClient();

  return useApiMutation({
    ...rest,
    mutationFn,
    
    onMutate: async (variables) => {
      // Annuler les requêtes en cours
      await queryClient.cancelQueries({ queryKey });

      // Sauvegarder la valeur précédente
      const previousData = queryClient.getQueryData(queryKey);

      // Optimistic update
      if (updater) {
        queryClient.setQueryData(queryKey, updater(previousData, variables));
      }

      // Retourner le contexte pour rollback
      return { previousData };
    },
    
    onError: (error, variables, context) => {
      // Rollback en cas d'erreur
      if (context?.previousData) {
        queryClient.setQueryData(queryKey, context.previousData);
      }
      
      // Appeler le onError original
      if (rest.onError) {
        rest.onError(error, variables, context);
      }
    },
    
    onSettled: () => {
      // Toujours refetch après mutation
      queryClient.invalidateQueries({ queryKey });
    }
  });
};
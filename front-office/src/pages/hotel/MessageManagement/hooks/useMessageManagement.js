import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessagesHotelAPI } from '../../../../api/hotel/Messages.api';

/**
 * 🔑 Clés de cache React Query
 */
export const MESSAGE_QUERY_KEYS = {
  all: ['messages'],
  lists: () => [...MESSAGE_QUERY_KEYS.all, 'list'],
  list: (filters) => [...MESSAGE_QUERY_KEYS.lists(), filters],
  details: () => [...MESSAGE_QUERY_KEYS.all, 'detail'],
  detail: (id) => [...MESSAGE_QUERY_KEYS.details(), id],
  stats: () => [...MESSAGE_QUERY_KEYS.all, 'stats'],
};

/**
 * 🎣 Hook personnalisé pour la gestion des messages avec React Query
 */
export const useMessageManagement = () => {
  const queryClient = useQueryClient();

  // ==================== ÉTATS LOCAUX ====================
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  // États de filtres
  const [filters, setFilters] = useState({
    type_demande: 'all',
    statut: 'all',
    date_debut: '',
    date_fin: '',
    search: '',
    per_page: 15,
    page: 1
  });

  // ==================== QUERIES (Récupération de données) ====================

  /**
   * 📋 Query pour récupérer la liste des messages
   */
  const {
    data: messagesData,
    isLoading: loading,
    error: messagesError,
    refetch: refetchMessages
  } = useQuery({
    queryKey: MESSAGE_QUERY_KEYS.list(filters),
    queryFn: () => MessagesHotelAPI.getMessages(filters),
    staleTime: 30000, // 30 secondes
    gcTime: 5 * 60 * 1000, // 5 minutes (anciennement cacheTime)
    select: (data) => ({
      messages: data.data || [],
      pagination: data.pagination || {}
    })
  });

  /**
   * 📊 Query pour récupérer les statistiques
   */
  const {
    data: statsData,
    isLoading: statsLoading,
    refetch: refetchStats
  } = useQuery({
    queryKey: MESSAGE_QUERY_KEYS.stats(),
    queryFn: () => MessagesHotelAPI.getStats(),
    staleTime: 60000, // 1 minute
    gcTime: 10 * 60 * 1000, // 10 minutes
    select: (data) => data.data || null
  });
  // ==================== MUTATIONS (Modifications de données) ====================

  /**
   * ✅ Mutation : Marquer un message comme lu
   */
  const markAsReadMutation = useMutation({
    mutationFn: (messageId) => MessagesHotelAPI.markAsRead(messageId),
    onMutate: async (messageId) => {
      // ✅ Annuler les requêtes en cours pour éviter les conflits
      await queryClient.cancelQueries({ queryKey: MESSAGE_QUERY_KEYS.lists() });

      // ✅ Snapshot de l'état actuel (pour rollback si erreur)
      const previousMessages = queryClient.getQueryData(MESSAGE_QUERY_KEYS.list(filters));

      // ✅ Mise à jour optimiste (instantanée)
      queryClient.setQueryData(MESSAGE_QUERY_KEYS.list(filters), (old) => ({
        ...old,
        data: old.data.map(msg =>
          msg.id === messageId ? { ...msg, statut: 'lu' } : msg
        )
      }));

      return { previousMessages };
    },
    onSuccess: () => {
      setSuccess('Message marqué comme lu');
      setTimeout(() => setSuccess(null), 3000);
      
      // ✅ Invalider les stats pour les rafraîchir
      queryClient.invalidateQueries({ queryKey: MESSAGE_QUERY_KEYS.stats() });
    },
    onError: (err, messageId, context) => {
      // ✅ Rollback en cas d'erreur
      queryClient.setQueryData(MESSAGE_QUERY_KEYS.list(filters), context.previousMessages);
      setError(err.message || 'Erreur lors du marquage comme lu');
      setTimeout(() => setError(null), 5000);
    }
  });

  /**
   * ✅ Mutation : Marquer plusieurs messages comme lus
   */
  const markMultipleAsReadMutation = useMutation({
    mutationFn: (messageIds) => MessagesHotelAPI.markMultipleAsRead(messageIds),
    onMutate: async (messageIds) => {
      await queryClient.cancelQueries({ queryKey: MESSAGE_QUERY_KEYS.lists() });

      const previousMessages = queryClient.getQueryData(MESSAGE_QUERY_KEYS.list(filters));

      queryClient.setQueryData(MESSAGE_QUERY_KEYS.list(filters), (old) => ({
        ...old,
        data: old.data.map(msg =>
          messageIds.includes(msg.id) ? { ...msg, statut: 'lu' } : msg
        )
      }));

      return { previousMessages };
    },
    onSuccess: (response) => {
      setSuccess(`${response.data.count} message(s) marqué(s) comme lu(s)`);
      setSelectedIds([]);
      setTimeout(() => setSuccess(null), 3000);
      queryClient.invalidateQueries({ queryKey: MESSAGE_QUERY_KEYS.stats() });
    },
    onError: (err, messageIds, context) => {
      queryClient.setQueryData(MESSAGE_QUERY_KEYS.list(filters), context.previousMessages);
      setError(err.message || 'Erreur lors du marquage multiple');
      setTimeout(() => setError(null), 5000);
    }
  });

  /**
   * 🔄 Mutation : Mettre à jour le statut
   */
  const updateStatusMutation = useMutation({
    mutationFn: ({ messageId, newStatus }) => MessagesHotelAPI.updateStatus(messageId, newStatus),
    onMutate: async ({ messageId, newStatus }) => {
      await queryClient.cancelQueries({ queryKey: MESSAGE_QUERY_KEYS.lists() });

      const previousMessages = queryClient.getQueryData(MESSAGE_QUERY_KEYS.list(filters));

      queryClient.setQueryData(MESSAGE_QUERY_KEYS.list(filters), (old) => ({
        ...old,
        data: old.data.map(msg =>
          msg.id === messageId ? { ...msg, statut: newStatus } : msg
        )
      }));

      // Mettre à jour le message sélectionné si c'est le même
      if (selectedMessage?.id === messageId) {
        setSelectedMessage(prev => ({ ...prev, statut: newStatus }));
      }

      return { previousMessages };
    },
    onSuccess: (response, { newStatus }) => {
      setSuccess(`Statut mis à jour : ${newStatus}`);
      setTimeout(() => setSuccess(null), 3000);
      queryClient.invalidateQueries({ queryKey: MESSAGE_QUERY_KEYS.stats() });
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(MESSAGE_QUERY_KEYS.list(filters), context.previousMessages);
      setError(err.message || 'Erreur lors de la mise à jour du statut');
      setTimeout(() => setError(null), 5000);
    }
  });

  /**
   * 💬 Mutation : Répondre à un message
   */
  const repondreMessageMutation = useMutation({
    mutationFn: ({ messageId, reponse }) => MessagesHotelAPI.repondreMessage(messageId, reponse),
    onMutate: async ({ messageId, reponse }) => {
      await queryClient.cancelQueries({ queryKey: MESSAGE_QUERY_KEYS.lists() });

      const previousMessages = queryClient.getQueryData(MESSAGE_QUERY_KEYS.list(filters));

      // Mise à jour optimiste
      queryClient.setQueryData(MESSAGE_QUERY_KEYS.list(filters), (old) => ({
        ...old,
        data: old.data.map(msg =>
          msg.id === messageId 
            ? { 
                ...msg, 
                reponse, 
                statut: 'traite',
                repondu_at: new Date().toISOString(),
                est_repondu: true
              } 
            : msg
        )
      }));

      // Mettre à jour le message sélectionné
      if (selectedMessage?.id === messageId) {
        setSelectedMessage(prev => ({
          ...prev,
          reponse,
          statut: 'traite',
          repondu_at: new Date().toISOString(),
          est_repondu: true
        }));
      }

      return { previousMessages };
    },
    onSuccess: () => {
      setSuccess('Réponse envoyée avec succès ! Un email a été envoyé au client.');
      setTimeout(() => setSuccess(null), 3000);
      queryClient.invalidateQueries({ queryKey: MESSAGE_QUERY_KEYS.stats() });
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(MESSAGE_QUERY_KEYS.list(filters), context.previousMessages);
      setError(err.message || 'Erreur lors de l\'envoi de la réponse');
      setTimeout(() => setError(null), 5000);
    }
  });

  /**
   * 🗑️ Mutation : Supprimer un message
   */
  const deleteMessageMutation = useMutation({
    mutationFn: (messageId) => MessagesHotelAPI.deleteMessage(messageId),
    onMutate: async (messageId) => {
      await queryClient.cancelQueries({ queryKey: MESSAGE_QUERY_KEYS.lists() });

      const previousMessages = queryClient.getQueryData(MESSAGE_QUERY_KEYS.list(filters));

      // Retirer immédiatement de la liste
      queryClient.setQueryData(MESSAGE_QUERY_KEYS.list(filters), (old) => ({
        ...old,
        data: old.data.filter(msg => msg.id !== messageId)
      }));

      // Fermer le modal si c'est le message actuel
      if (selectedMessage?.id === messageId) {
        setSelectedMessage(null);
      }

      return { previousMessages };
    },
    onSuccess: () => {
      setSuccess('Message archivé avec succès');
      setTimeout(() => setSuccess(null), 3000);
      queryClient.invalidateQueries({ queryKey: MESSAGE_QUERY_KEYS.stats() });
    },
    onError: (err, messageId, context) => {
      queryClient.setQueryData(MESSAGE_QUERY_KEYS.list(filters), context.previousMessages);
      setError(err.message || 'Erreur lors de la suppression');
      setTimeout(() => setError(null), 5000);
    }
  });

  /**
   * 📥 Mutation : Exporter en CSV
   */
  const exportToCSVMutation = useMutation({
    mutationFn: () => MessagesHotelAPI.exportToCSV(),
    onSuccess: () => {
      setSuccess('Export CSV réussi');
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err) => {
      setError(err.message || 'Erreur lors de l\'export');
      setTimeout(() => setError(null), 5000);
    }
  });

  // ==================== FONCTIONS WRAPPER ====================

  const fetchMessageDetails = useCallback(async (messageId) => {
    try {
      const response = await MessagesHotelAPI.getMessageDetails(messageId);
      if (response.success) {
        setSelectedMessage(response.data);
      }
    } catch (err) {
      setError(err.message || 'Erreur lors de la récupération du message');
      console.error('Erreur fetchMessageDetails:', err);
    }
  }, []);

  const markAsRead = useCallback((messageId) => {
    markAsReadMutation.mutate(messageId);
  }, [markAsReadMutation]);

  const markMultipleAsRead = useCallback((messageIds) => {
    if (!messageIds || messageIds.length === 0) return;
    markMultipleAsReadMutation.mutate(messageIds);
  }, [markMultipleAsReadMutation]);

  const updateStatus = useCallback((messageId, newStatus) => {
    updateStatusMutation.mutate({ messageId, newStatus });
  }, [updateStatusMutation]);

  const repondreMessage = useCallback((messageId, reponse) => {
    repondreMessageMutation.mutate({ messageId, reponse });
  }, [repondreMessageMutation]);

  const deleteMessage = useCallback((messageId) => {
    deleteMessageMutation.mutate(messageId);
  }, [deleteMessageMutation]);

  const exportToCSV = useCallback(() => {
    exportToCSVMutation.mutate();
  }, [exportToCSVMutation]);

  // ==================== GESTION DES FILTRES ====================

  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
      page: 1
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      type_demande: 'all',
      statut: 'all',
      date_debut: '',
      date_fin: '',
      search: '',
      per_page: 15,
      page: 1
    });
  }, []);

  const changePage = useCallback((page) => {
    setFilters(prev => ({ ...prev, page }));
  }, []);

  // ==================== SÉLECTION MULTIPLE ====================

  const toggleSelectMessage = useCallback((messageId) => {
    setSelectedIds(prev => 
      prev.includes(messageId)
        ? prev.filter(id => id !== messageId)
        : [...prev, messageId]
    );
  }, []);

  const toggleSelectAll = useCallback(() => {
    const messages = messagesData?.messages || [];
    if (selectedIds.length === messages.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(messages.map(msg => msg.id));
    }
  }, [messagesData, selectedIds]);

  const clearSelection = useCallback(() => {
    setSelectedIds([]);
  }, []);

  // ==================== CALCULS MÉMORISÉS ====================

  const messages = useMemo(() => messagesData?.messages || [], [messagesData]);
  const pagination = useMemo(() => messagesData?.pagination || {}, [messagesData]);
  const stats = useMemo(() => statsData || null, [statsData]);

  const selectedCount = useMemo(() => selectedIds.length, [selectedIds]);

  const allSelected = useMemo(
    () => messages.length > 0 && selectedIds.length === messages.length,
    [messages, selectedIds]
  );

  const hasUnreadSelected = useMemo(
    () => messages.some(msg => selectedIds.includes(msg.id) && msg.statut === 'nouveau'),
    [messages, selectedIds]
  );

  // ==================== RETOUR ====================

  return {
    // Données
    messages,
    stats,
    selectedMessage,
    pagination,
    filters,
    
    // États de chargement
    loading,
    statsLoading,
    error: error || messagesError?.message,
    success,
    
    // Sélection
    selectedIds,
    selectedCount,
    allSelected,
    hasUnreadSelected,
    
    // Actions
    fetchMessages: refetchMessages,
    fetchStats: refetchStats,
    fetchMessageDetails,
    markAsRead,
    markMultipleAsRead,
    updateStatus,
    repondreMessage, // ✅ NOUVEAU
    deleteMessage,
    exportToCSV,
    
    // Filtres
    updateFilters,
    resetFilters,
    changePage,
    
    // Sélection
    toggleSelectMessage,
    toggleSelectAll,
    clearSelection,
    
    // Utilitaires
    setSelectedMessage,
    setError,
    setSuccess,
    
    // États de mutation (pour UI)
    isMarkingAsRead: markAsReadMutation.isPending,
    isUpdatingStatus: updateStatusMutation.isPending,
    isDeleting: deleteMessageMutation.isPending,
    isReplying: repondreMessageMutation.isPending, // ✅ NOUVEAU
  };
};
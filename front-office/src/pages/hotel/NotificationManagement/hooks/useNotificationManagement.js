// hooks/useNotificationManagement.js
import { useState, useCallback, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import {useAuth} from '../../../../hooks/useAuth'
import { notificationsApi } from '../../../../api/auth/notification.api';
import useRealtimeNotifications from './useRealtimeNotifications';
import { useSearchParams } from 'react-router-dom';

// ==================== CONSTANTES ====================
const ITEMS_PER_PAGE = 10;

const TYPE_CONFIGS = {
  'reservation_externe': { 
    label: 'Réservation Externe',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: '🏨',
    gradient: 'from-blue-500 to-blue-600',
    bgColor: 'bg-blue-50/30'
  },
  'reservation': { 
    label: 'Réservation',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: '🏨',
    gradient: 'from-blue-500 to-blue-600',
    bgColor: 'bg-blue-50/30'
  },
  'reservation_confirmée': {
    label: 'Confirmée',
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: '✓',
    gradient: 'from-green-500 to-green-600',
    bgColor: 'bg-green-50/30'
  },
  'reservation_annulée': {
    label: 'Annulée',
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: '✕',
    gradient: 'from-red-500 to-red-600',
    bgColor: 'bg-red-50/30'
  },
  'paiement': { 
    label: 'Paiement',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    icon: '💰',
    gradient: 'from-purple-500 to-purple-600',
    bgColor: 'bg-purple-50/30'
  },
  'success': {
    label: 'Succès',
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: '✅',
    gradient: 'from-green-500 to-green-600',
    bgColor: 'bg-green-50/30'
  },
  'warning': {
    label: 'Attention',
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: '⚠️',
    gradient: 'from-yellow-500 to-yellow-600',
    bgColor: 'bg-yellow-50/30'
  },
  'error': {
    label: 'Erreur',
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: '❌',
    gradient: 'from-red-500 to-red-600',
    bgColor: 'bg-red-50/30'
  },
  'info': {
    label: 'Information',
    color: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    icon: 'ℹ️',
    gradient: 'from-cyan-500 to-cyan-600',
    bgColor: 'bg-cyan-50/30'
  }
};

const useNotificationManagement = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  
  // ==================== ÉTATS ====================
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  // ==================== HOOKS TEMPS RÉEL ====================
  const {
    notifications: realTimeNotifications,
    unreadCount: rtUnreadCount,
    isConnected,
    markAsRead: rtMarkAsRead,
    markAllAsRead: rtMarkAllAsRead
  } = useRealtimeNotifications(user.idUtilisateur,user.idHotel);

  // ==================== QUERIES ====================
  const { data: notificationsData, isLoading: loadingNotifications } = useQuery({
    queryKey: ['notifications', currentPage],
    queryFn: () => notificationsApi.getNotifications({
      per_page: ITEMS_PER_PAGE,
      page: currentPage
    }),
    staleTime: 30000,
    keepPreviousData: true
  });

  const { data: statsData, isLoading: loadingStats } = useQuery({
    queryKey: ['notifications-stats'],
    queryFn: notificationsApi.getStats,
    staleTime: 60000
  });

  // ==================== DONNÉES DÉRIVÉES ====================
  const allNotifications = useMemo(() => {
    const apiNotifs = notificationsData?.data || [];
    
    // Créer une map pour éviter les doublons par ID
    const uniqueMap = new Map();
    
    // On ajoute d'abord les notifs temps réel (les plus fraîches)
    realTimeNotifications.forEach(n => {
      uniqueMap.set(n.notification_id || n.id, n);
    });
    
    // On complète avec l'API
    apiNotifs.forEach(n => {
      const id = n.notification_id || n.id;
      if (!uniqueMap.has(id)) {
        uniqueMap.set(id, n);
      }
    });
    
    return Array.from(uniqueMap.values());
  }, [notificationsData, realTimeNotifications]);

  const paginationInfo = useMemo(() => 
    notificationsData?.pagination || {
      current_page: 1,
      last_page: 1,
      per_page: ITEMS_PER_PAGE,
      total: 0
    },
    [notificationsData]
  );

  const filteredNotifications = useMemo(() => {
    return allNotifications
      .filter(notif => {
        if (!notif?.titre || !notif?.message) return false;

        const matchesSearch = 
          notif.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          notif.message.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = 
          statusFilter === 'all' || 
          (statusFilter === 'unread' && !notif.is_read) ||
          (statusFilter === 'read' && notif.is_read);
        
        const matchesType = 
          typeFilter === 'all' || 
          notif.type === typeFilter;

        return matchesSearch && matchesStatus && matchesType;
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }, [allNotifications, searchTerm, statusFilter, typeFilter]);

  const stats = useMemo(() => {
    const apiStats = statsData?.data || {};
    
    return {
      total: apiStats.total || allNotifications.length,
      unread: apiStats.unread || rtUnreadCount,
      read: apiStats.read || (allNotifications.length - rtUnreadCount),
      by_type: apiStats.by_type || {}
    };
  }, [statsData, allNotifications, rtUnreadCount]);

  const selectedNotificationId = searchParams.get('notification');

  // ==================== MUTATIONS ====================
  const markAsReadMutation = useMutation({
    mutationFn: notificationsApi.markAsRead,
    onSuccess: (_, notificationId) => {
      rtMarkAsRead(notificationId);
      queryClient.invalidateQueries(['notifications']);
      queryClient.invalidateQueries(['notifications-stats']);
      toast.success('✅ Notification marquée comme lue');
    },
    onError: () => {
      toast.error('❌ Erreur lors du marquage');
    }
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: notificationsApi.markAllAsRead,
    onSuccess: () => {
      rtMarkAllAsRead();
      queryClient.invalidateQueries(['notifications']);
      queryClient.invalidateQueries(['notifications-stats']);
      toast.success('✅ Toutes les notifications marquées comme lues');
    },
    onError: () => {
      toast.error('❌ Erreur lors du marquage global');
    }
  });

  const deleteNotificationMutation = useMutation({
    mutationFn: notificationsApi.deleteNotification,
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
      queryClient.invalidateQueries(['notifications-stats']);
      toast.success('🗑️ Notification supprimée');
    },
    onError: () => {
      toast.error('❌ Erreur lors de la suppression');
    }
  });

  // ==================== HANDLERS ====================
  const handleMarkAsRead = useCallback((notificationId) => {
    markAsReadMutation.mutate(notificationId);
  }, [markAsReadMutation]);

  const handleMarkAllAsRead = useCallback(() => {
    markAllAsReadMutation.mutate();
  }, [markAllAsReadMutation]);

  const handleDelete = useCallback((notificationId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette notification ?')) {
      deleteNotificationMutation.mutate(notificationId);
    }
  }, [deleteNotificationMutation]);

  const handleSearch = useCallback((value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  }, []);

  const handleStatusFilter = useCallback((value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  }, []);

  const handleTypeFilter = useCallback((value) => {
    setTypeFilter(value);
    setCurrentPage(1);
  }, []);

  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  const handleExport = useCallback(() => {
    const data = JSON.stringify(filteredNotifications, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notifications-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('📥 Export réussi !');
  }, [filteredNotifications]);

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries(['notifications']);
    queryClient.invalidateQueries(['notifications-stats']);
    toast.info('🔄 Actualisation...');
  }, [queryClient]);

  // ==================== UTILITAIRES ====================
  const getTypeConfig = useCallback((type) => {
    return TYPE_CONFIGS[type] || {
      label: type || 'Notification',
      color: 'bg-gray-100 text-gray-800 border-gray-200',
      icon: '🔔',
      gradient: 'from-gray-500 to-gray-600',
      bgColor: 'bg-gray-50/30'
    };
  }, []);

  const formatDate = useCallback((dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Date inconnue';
    }
  }, []);

  const isNotificationSelected = useCallback((notification) => {
    return selectedNotificationId === String(notification.notification_id);
  }, [selectedNotificationId]);

  // ==================== RETOUR ====================
  return {
    // Données
    notifications: filteredNotifications,
    allNotifications,
    paginationInfo,
    stats,
    
    // États
    isLoading: loadingNotifications || loadingStats,
    isConnected,
    searchTerm,
    statusFilter,
    typeFilter,
    currentPage,
    selectedNotificationId,
    
    // Handlers
    handleMarkAsRead,
    handleMarkAllAsRead,
    handleDelete,
    handleSearch,
    handleStatusFilter,
    handleTypeFilter,
    handlePageChange,
    handleExport,
    handleRefresh,
    
    // Utilitaires
    getTypeConfig,
    formatDate,
    isNotificationSelected,
    
    // Constantes
    itemsPerPage: ITEMS_PER_PAGE,
    typeConfigs: TYPE_CONFIGS,
  };
};
export default useNotificationManagement;
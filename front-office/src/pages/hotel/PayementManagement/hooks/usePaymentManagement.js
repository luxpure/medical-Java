// hooks/usePaymentManagement.js
import { useState, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { paiementsApi } from '../../../../api/hotel/paiements.api';
import { usePagination } from '../../../../hooks/usePagination';

// ==================== CONSTANTES ====================
const ITEMS_PER_PAGE = 10;

const STATUT_OPTIONS = [
  { value: 'all', label: 'Tous les statuts' },
  { value: 'réussi', label: 'Réussi' },
  { value: 'en_attente', label: 'En attente' },
  { value: 'échoué', label: 'Échoué' },
  { value: 'remboursé', label: 'Remboursé' }
];

const STATUT_CONFIG = {
  'réussi': {
    label: 'Réussi',
    color: 'green',
    icon: 'CheckCircle',
    class: 'bg-green-100 text-green-800 border-green-200'
  },
  'en_attente': {
    label: 'En attente',
    color: 'yellow',
    icon: 'Clock',
    class: 'bg-yellow-100 text-yellow-800 border-yellow-200'
  },
  'échoué': {
    label: 'Échoué',
    color: 'red',
    icon: 'XCircle',
    class: 'bg-red-100 text-red-800 border-red-200'
  },
  'remboursé': {
    label: 'Remboursé',
    color: 'blue',
    icon: 'RotateCcw',
    class: 'bg-blue-100 text-blue-800 border-blue-200'
  }
};

export const usePaymentManagement = () => {
  // ==================== ÉTATS ====================
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isDownloading, setIsDownloading] = useState(null);

  // ==================== PAGINATION ====================
  const pagination = usePagination({
    items: [],
    itemsPerPage: ITEMS_PER_PAGE,
    initialPage: 1,
  });

  // ==================== QUERY ====================
  const { 
    data: paymentsData, 
    isLoading, 
    isError,
    refetch 
  } = useQuery({
    queryKey: ['payments', pagination.currentPage, searchTerm, statusFilter],
    queryFn: async () => {
      const params = {
        page: pagination.currentPage,
        per_page: ITEMS_PER_PAGE,
        search: searchTerm || undefined,
        statut: statusFilter !== 'all' ? statusFilter : undefined,
      };
      
      return await paiementsApi.getPayments(params);
    },
    keepPreviousData: true,
    staleTime: 30000, // 30 secondes
  });

  // ==================== DONNÉES DÉRIVÉES ====================
  const payments = useMemo(() => paymentsData?.data || [], [paymentsData]);
  
  const paginationInfo = useMemo(() => 
    paymentsData?.pagination || {
      current_page: 1,
      last_page: 1,
      per_page: ITEMS_PER_PAGE,
      total: 0,
    }, 
    [paymentsData]
  );

  const stats = useMemo(() => {
    if (!payments.length) {
      return {
        total: 0,
        totalMontant: 0,
        reussi: 0,
        enAttente: 0,
        echoue: 0,
        rembourse: 0
      };
    }

    return {
      total: payments.length,
      totalMontant: payments.reduce((sum, p) => sum + parseFloat(p.montant || 0), 0),
      reussi: payments.filter(p => p.statut === 'réussi').length,
      enAttente: payments.filter(p => p.statut === 'en_attente').length,
      echoue: payments.filter(p => p.statut === 'échoué').length,
      rembourse: payments.filter(p => p.statut === 'remboursé').length,
    };
  }, [payments]);

  // ==================== HANDLERS ====================
  
  /**
   * Télécharger le reçu d'un paiement
   */
  const handleDownloadRecu = useCallback(async (paiement) => {
    if (!paiement?.paiement_id) {
      toast.error('Paiement introuvable');
      return;
    }

    // Vérifier si le téléchargement est autorisé
    if (!['réussi', 'remboursé'].includes(paiement.statut)) {
      toast.warning('Le reçu n\'est disponible que pour les paiements réussis ou remboursés');
      return;
    }

    try {
      setIsDownloading(paiement.paiement_id);
      
      await paiementsApi.downloadRecuPaiement(paiement.paiement_id);
      
      toast.success('📄 Reçu téléchargé avec succès !');
    } catch (error) {
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        'Erreur lors du téléchargement du reçu';
      
      toast.error(errorMessage);
    } finally {
      setIsDownloading(null);
    }
  }, []);

  /**
   * Rechercher des paiements
   */
  const handleSearch = useCallback((value) => {
    setSearchTerm(value);
    pagination.setCurrentPage(1); // Reset à la page 1
  }, [pagination]);

  /**
   * Filtrer par statut
   */
  const handleFilterChange = useCallback((value) => {
    setStatusFilter(value);
    pagination.setCurrentPage(1); // Reset à la page 1
  }, [pagination]);

  /**
   * Obtenir la configuration du statut
   */
  const getStatutConfig = useCallback((statut) => {
    return STATUT_CONFIG[statut] || {
      label: statut,
      color: 'gray',
      icon: 'HelpCircle',
      class: 'bg-gray-100 text-gray-800'
    };
  }, []);

  /**
   * Formater le montant
   */
  const formatMontant = useCallback((montant) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD',
      minimumFractionDigits: 2,
    }).format(montant);
  }, []);

  /**
   * Formater la date
   */
  const formatDate = useCallback((date) => {
    if (!date) return '—';
    
    return new Intl.DateTimeFormat('fr-FR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  }, []);

  // ==================== RETOUR ====================
  return {
    // Données
    payments,
    paginationInfo,
    stats,
    
    // États
    isLoading,
    isError,
    isDownloading,
    searchTerm,
    statusFilter,
    
    // Options
    statutOptions: STATUT_OPTIONS,
    
    // Handlers
    handleDownloadRecu,
    handleSearch,
    handleFilterChange,
    refetch,
    
    // Pagination
    pagination: {
      currentPage: paginationInfo.current_page,
      lastPage: paginationInfo.last_page,
      perPage: paginationInfo.per_page,
      total: paginationInfo.total,
      setCurrentPage: pagination.setCurrentPage,
    },
    
    // Utilitaires
    getStatutConfig,
    formatMontant,
    formatDate,
  };
};
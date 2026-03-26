// hooks/useReservationManagement.js
import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { reservationsApi } from "../../../../api/hotel/reservations.api";
import { usePagination } from '../../../../hooks/usePagination';

// ==================== CONSTANTES ====================
const INITIAL_RESERVATION = {
  client: {
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    adresse: '',
    ville: '',
    pays: 'Maroc',
    CNI: '',
    date_naissance: ''
  },
  chambre: '',
  dateArrivee: '',
  dateDepart: '',
  personnes: 1,
  notes: ''
};

const STATUT_COLORS = {
  'confirmée': 'bg-green-100 text-green-800',
  'en_attente': 'bg-yellow-100 text-yellow-800',
  'annulée': 'bg-red-100 text-red-800',
  'check-in': 'bg-blue-100 text-blue-800',
  'check-out': 'bg-gray-100 text-gray-800'
};

export const useReservationManagement = () => {
  const queryClient = useQueryClient();
  
  // ==================== ÉTATS ====================
  const [showModal, setShowModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [editingReservation, setEditingReservation] = useState(null);
  const [filterStatus, setFilterStatus] = useState('Toutes');
  const [dateDebut, setDateDebutState] = useState('');
  const [dateFin, setDateFinState]     = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [newReservation, setNewReservation] = useState(INITIAL_RESERVATION);

  // ==================== PAGINATION ====================
  const pagination = usePagination({
    items: [],
    itemsPerPage: 10,
    initialPage: 1
  });

  // ==================== QUERIES ====================
  const { 
    data: reservationsData, 
    isLoading: loadingReservations,
    isFetching: loadingPage
  } = useQuery({
    queryKey: ["reservationsInterne", pagination.currentPage, filterStatus, searchTerm, dateDebut, dateFin],
    queryFn: () => reservationsApi.getReservationsInterne({
      page: pagination.currentPage,
      per_page: 10,
      status: filterStatus !== 'Toutes' ? filterStatus : undefined,
      search: searchTerm || undefined,
      date_debut: dateDebut    || undefined,  
      date_fin:   dateFin      || undefined, 
    }),
    keepPreviousData: true,
    staleTime: 30000
  });

  // ==================== DONNÉES DÉRIVÉES ====================
  const reservations = useMemo(() => reservationsData?.data || [], [reservationsData]);
  const paginationData = useMemo(() => reservationsData?.pagination || {}, [reservationsData]);

  const stats = useMemo(() => {
    const total = paginationData.total || 0;
    return {
      totalReservations: total,
      confirmed: reservations.filter(r => r.statut === 'confirmée').length,
      pending: reservations.filter(r => r.statut === 'en_attente').length,
      checkIn: reservations.filter(r => r.statut === 'check-in').length,
    };
  }, [reservations, paginationData]);

  // ==================== MUTATIONS ====================
  const addReservationMutation = useMutation({
    mutationFn: reservationsApi.addReservationIntern,
    onSuccess: () => {
      queryClient.invalidateQueries(['reservationsInterne']);
      toast.success("🎉 Réservation ajoutée avec succès !");
      handleCloseModal();
    },
    onError: (error) => {
      const message = error.response?.data?.message || "Erreur lors de l'ajout de la réservation";
      toast.error(`❌ ${message}`);
    }
  });

  const updateReservationMutation = useMutation({
    mutationFn: ({ reservation_id, payload }) => 
      reservationsApi.updateReservation(reservation_id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['reservationsInterne']);
      toast.success("✅ Réservation mise à jour avec succès !");
      handleCloseModal();
    },
    onError: (error) => {
      const message = error.response?.data?.message || "Erreur lors de la mise à jour";
      toast.error(`❌ ${message}`);
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ reservation_id, statut }) => 
      reservationsApi.updateReservationStatus(reservation_id, statut),
    onSuccess: (data) => {
      queryClient.invalidateQueries(['reservationsInterne']);
      toast.success("✅ Statut mis à jour avec succès !");
      
      if (data.facture) {
        reservationsApi.sendFactureEmail(data.facture.facture_id)
          .then(() => toast.success("📧 Facture envoyée au client !"))
          .catch(() => toast.error("❌ Erreur lors de l'envoi de la facture."));
      }
    },
    onError: (error) => {
      const message = error.response?.data?.message || "Erreur lors de la mise à jour du statut";
      toast.error(`❌ ${message}`);
    }
  });

  const paymentMutation = useMutation({
    mutationFn: ({ reservation_id, montant }) => 
      reservationsApi.enregistrerPaiement(reservation_id, montant),
    onSuccess: () => {
      queryClient.invalidateQueries(['reservationsInterne']);
      toast.success("💰 Paiement enregistré avec succès !");
      setSelectedReservation(null);
    },
    onError: (error) => {
      const message = error.response?.data?.message || "Erreur lors de l'enregistrement du paiement";
      toast.error(`❌ ${message}`);
    }
  });

  // ==================== HANDLERS ====================
  const handleCloseModal = useCallback(() => {
    setShowModal(false);
    setEditingReservation(null);
    setNewReservation(INITIAL_RESERVATION);
  }, []);

  const handleAddReservation = useCallback(() => {
    setNewReservation(INITIAL_RESERVATION);
    setEditingReservation(null);
    setShowModal(true);
  }, []);

  const handleEditReservation = useCallback((reservation) => {
    const formatDate = (dateString) => {
      if (!dateString) return '';
      return dateString.split('T')[0];
    };

    setNewReservation({
      client: {
        prenom: reservation.client?.prenom || '',
        nom: reservation.client?.nom || '',
        email: reservation.client?.email || '',
        telephone: reservation.client?.telephone || '',
        adresse: reservation.client?.adresse || '',
        ville: reservation.client?.ville || '',
        pays: reservation.client?.pays || 'Maroc',
        CNI: reservation.client?.CNI || '',
        date_naissance: formatDate(reservation.client?.date_naissance)
      },
      chambre: reservation.chambre,
      dateArrivee: formatDate(reservation.date_debut),
      dateDepart: formatDate(reservation.date_fin),
      personnes: reservation.nombre_personnes || 1,
      notes: reservation.notes || ''
    });
    
    setEditingReservation(reservation);
    setShowModal(true);
  }, []);

  const handleSubmitReservation = useCallback((reservationData) => {
    if (!reservationData.chambre_id) {
      toast.error("❌ Veuillez sélectionner une chambre !");
      return;
    }
    
    if (!reservationData.reservation.date_debut || !reservationData.reservation.date_fin) {
      toast.error("❌ Veuillez sélectionner les dates de séjour !");
      return;
    }

    const payload = {
      prenom: reservationData.client.prenom || '',
      nom: reservationData.client.nom || '',
      email: reservationData.client.email || '',
      telephone: reservationData.client.telephone || '',
      adresse: reservationData.client.adresse || '',
      ville: reservationData.client.ville || '',
      pays: reservationData.client.pays || 'Maroc',
      CNI: reservationData.client.CNI || '',
      date_naissance: reservationData.client.date_naissance || '',
      chambre_id: reservationData.chambre_id,
      nombre_personnes: reservationData.personnes || 1,
      date_debut: reservationData.reservation.date_debut,
      date_fin: reservationData.reservation.date_fin,
      notes: reservationData.reservation.notes || ''
    };

    if (editingReservation) {
      updateReservationMutation.mutate({ 
        reservation_id: editingReservation.reservation_id, 
        payload 
      });
    } else {
      addReservationMutation.mutate(payload);
    }
  }, [editingReservation, updateReservationMutation, addReservationMutation]);

  const handleStatusChange = useCallback((reservation_id, statut) => {
    updateStatusMutation.mutate({ reservation_id, statut });
  }, [updateStatusMutation]);

  const handleDateDebutChange = useCallback((date) => {
    setDateDebutState(date);
    pagination.setCurrentPage(1);
    // ✅ Si date_debut > date_fin, reset date_fin
    if (dateFin && date > dateFin) setDateFinState('');
  }, [pagination, dateFin]);

  const handleDateFinChange = useCallback((date) => {
    setDateFinState(date);
    pagination.setCurrentPage(1);
  }, [pagination]);

  const handlePayment = useCallback(async (reservation_id, montant) => {
    await paymentMutation.mutateAsync({ reservation_id, montant });
  }, [paymentMutation]);

  const handleDownloadFacture = useCallback(async (reservationId) => {
    try {
      await reservationsApi.downloadFactureByReservation(reservationId);
      toast.success("📄 Facture téléchargée !");
    } catch (error) {
      console.error("Erreur téléchargement facture :", error);
      toast.error("❌ Erreur lors du téléchargement");
    }
  }, []);

  const handlePageChange = useCallback((newPage) => {
    if (newPage >= 1 && newPage <= (paginationData.last_page || 1)) {
      pagination.setCurrentPage(newPage);
    }
  }, [pagination, paginationData]);

  const handleFilterChange = useCallback((newFilter) => {
    console.log('newFilter:',newFilter);
    setFilterStatus(newFilter);  
    pagination.setCurrentPage(1);
  }, [pagination]);

  // ── AJOUTER handleClearFilters ──
  const handleClearFilters = useCallback(() => {
    setFilterStatus('Toutes');
    setSearchTerm('');
    setDateDebutState('');
    setDateFinState('');
    pagination.setCurrentPage(1);
  }, [pagination]);

  const handleSearchChange = useCallback((newSearch) => {
    setSearchTerm(newSearch);
    pagination.setCurrentPage(1);
  }, [pagination]);

  const updateClientField = useCallback((field, value) => {
    setNewReservation(prev => ({
      ...prev,
      client: {
        ...prev.client,
        [field]: value
      }
    }));
  }, []);

  const updateReservationField = useCallback((field, value) => {
    setNewReservation(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  // ==================== UTILITAIRES ====================
  const getStatusColor = useCallback((statut) => {
    return STATUT_COLORS[statut] || 'bg-gray-100 text-gray-800';
  }, []);

  const formatCurrency = useCallback((amount) => {
    return new Intl.NumberFormat('fr-FR', { 
      style: 'currency', 
      currency: 'MAD' 
    }).format(amount);
  }, []);

  // ==================== RETOUR ====================
  return {
    // États UI
    showModal,
    setShowModal,
    selectedReservation,
    editingReservation,
    newReservation,
    setNewReservation,
    
    // Filtres
    filterStatus,
    setFilterStatus: handleFilterChange,
    searchTerm,
    setSearchTerm: handleSearchChange,
    dateDebut,
    dateFin,
    setDateDebut: handleDateDebutChange,
    setDateFin:   handleDateFinChange,
    handleClearFilters,
    
    // Données
    reservations,
    loadingReservations,
    loadingPage,
    paginationData,
    stats,
    
    // Handlers
    handleAddReservation,
    handleEditReservation,
    handleSubmitReservation,
    handleStatusChange,
    handleDownloadFacture,
    handlePayment,
    handlePageChange,
    updateClientField,
    updateReservationField,
    
    // Utilitaires
    getStatusColor,
    formatCurrency,
    
    // États mutations
    isSaving: addReservationMutation.isPending || updateReservationMutation.isPending,
  };
};
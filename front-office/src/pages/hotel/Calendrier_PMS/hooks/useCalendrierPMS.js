// src/pages/hotel/Calendrier_PMS/hooks/useCalendrierPMS.js
import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { calendrierPMSApi } from '../../../../api/hotel/calendrierPMS.api';

/**
 * 🎯 Hook personnalisé pour gérer le Calendrier PMS
 * Sépare la logique métier de l'UI
 */
export const useCalendrierPMS = () => {
  const queryClient = useQueryClient();
  
  // ==================== ÉTATS LOCAUX ====================
  const [selectedRoomType, setSelectedRoomType] = useState(null);
  const [selectedDateRange, setSelectedDateRange] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [notification, setNotification] = useState(null);

  // ==================== QUERIES ====================

  /**
   * 🏨 Récupérer les types de chambres
   */
  const { 
    data: roomTypesData, 
    isLoading: roomTypesLoading,
    error: roomTypesError 
  } = useQuery({
    queryKey: ['roomTypes'],
    queryFn: async () => {      
      const response = await calendrierPMSApi.getRoomTypes();
      
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2
  });

    /**
     * 🏠 Récupérer les chambres filtrées par type
     */

    const formatDateLocal = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
    const { 
    data: chambresData, 
    isLoading: chambresLoading 
    } = useQuery({
    queryKey: ['chambres', selectedRoomType, selectedDateRange], // ⚠️ Ajouter selectedDateRange
    queryFn: async () => {
        const params = {};
        
        if (selectedRoomType) {
        params.type_filter = selectedRoomType;
        }
        
        // ⚠️ AJOUT : Passer les dates au backend
        if (selectedDateRange) {
        params.date_debut = formatDateLocal(selectedDateRange.checkIn);
        params.date_fin = formatDateLocal(selectedDateRange.checkOut);
        }
        
        const response = await calendrierPMSApi.getChambres(params);
        return response.data;
    },
    enabled: !!selectedRoomType, // N'exécuter que si un type est sélectionné
    staleTime: 5 * 60 * 1000
    });

    /**
     * 📋 Récupérer les réservations pour le calendrier
     */
    const { 
    data: reservationsData, 
    isLoading: reservationsLoading 
    } = useQuery({
    queryKey: ['reservations', currentDate, selectedRoomType],
    queryFn: async () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const dateDebut = new Date(year, month, 1).toISOString().split('T')[0];
        const dateFin = new Date(year, month + 1, 0).toISOString().split('T')[0];
        
        const params = {
        date_debut: dateDebut,
        date_fin: dateFin
        };
        
        if (selectedRoomType) {
        params.type_filter = selectedRoomType;
        }
        
        const response = await calendrierPMSApi.getReservations(params);
        return response.data;
    },
    enabled: !!selectedRoomType, // ✅ Déjà correct
    staleTime: 2 * 60 * 1000,
    // 🆕 AJOUT : Options pour éviter le rechargement complet
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    keepPreviousData: true // ⚡ Garde les données précédentes pendant le chargement
    });

  /**
   * 👥 Rechercher des clients
   */
  const searchClientsQuery = useCallback(async (searchTerm) => {
    if (!searchTerm || searchTerm.length < 2) return [];
    
    try {
      const response = await calendrierPMSApi.searchClients(searchTerm);
      return response.data || [];
    } catch (error) {
      console.error('Erreur recherche clients:', error);
      return [];
    }
  }, []);

  // ==================== MUTATIONS ====================

  /**
   * 🆕 Créer une nouvelle réservation
   */
  const createReservationMutation = useMutation({
    mutationFn: (reservationData) => calendrierPMSApi.createReservation(reservationData),
    onSuccess: (response) => {
      // Invalider les caches pour rafraîchir les données
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['roomTypes'] });
      queryClient.invalidateQueries({ queryKey: ['chambres'] });
      
      showNotification('success', response.message || 'Réservation créée avec succès !');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Erreur lors de la création de la réservation';
      showNotification('error', message);
    }
  });

  // ==================== HANDLERS ====================

  /**
   * 📅 Sélectionner un type de chambre
   */
  const handleRoomTypeSelect = useCallback((typeName) => {
    setSelectedRoomType(typeName);
    setSelectedDateRange(null);
  }, []);

  /**
   * 📆 Sélectionner une plage de dates
   */
  const handleDateRangeSelect = useCallback((dateRange) => {
    setSelectedDateRange(dateRange);
  }, []);

  /**
   * 💾 Soumettre une réservation
   */
  const handleReservationSubmit = useCallback(async (formData) => {
    try {
      // Préparer les données selon le format backend
      const reservationData = {
        // Client
        client_id: formData.client_id || undefined,
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        telephone: formData.telephone,
        CNI:formData.CNI,
        date_naissance:formData.date_naissance,
        ville:formData.ville,
        pays:formData.pays,
        adresse:formData.adresse,
        
        // Réservation
        chambre_id: parseInt(formData.chambre_id),
        date_debut: formData.date_debut,
        date_fin: formData.date_fin,
        nombre_adultes: parseInt(formData.nombre_adultes),
        nombre_enfants: parseInt(formData.nombre_enfants),
        
        etat_paiement: formData.etat_paiement,
        methode_paiement: formData.methode_paiement || undefined,
        
        // Optionnel
        notes: formData.notes || undefined,
        services: formData.services || []
      };

      await createReservationMutation.mutateAsync(reservationData);
      
      // Reset après succès
      setSelectedRoomType(null);
      setSelectedDateRange(null);
      
      return true;
    } catch (error) {
      console.error('Erreur soumission réservation:', error);
      return false;
    }
  }, [createReservationMutation]);

  /**
   * 🔔 Afficher une notification
   */
  const showNotification = useCallback((type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  }, []);

  /**
   * 📅 Changer de mois
   */
  const handlePrevMonth = useCallback(() => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  }, []);

  const handleNextMonth = useCallback(() => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  }, []);

  const handleToday = useCallback(() => {
    setCurrentDate(new Date());
  }, []);

  // ==================== COMPUTED VALUES ====================

  /**
   * 🏠 Chambres disponibles pour la période sélectionnée
   */
  const availableRooms = chambresData || [];

  /**
   * 📋 Réservations formatées
   */
  const reservations = reservationsData || [];

  /**
   * 🏨 Types de chambres formatés
   */
  const roomTypes = roomTypesData || [];

  /**
   * ⏳ États de chargement globaux
   */
  const isLoading = roomTypesLoading;
  const isCalendarLoading = chambresLoading || reservationsLoading;

  // ==================== RETURN ====================

  return {
    // États
    selectedRoomType,
    selectedDateRange,
    currentDate,
    notification,
    
    // Données
    roomTypes,
    availableRooms,
    reservations,
    
    // États de chargement
    isLoading,
    isCalendarLoading,
    isCreating: createReservationMutation.isPending,
    
    // Handlers
    handleRoomTypeSelect,
    handleDateRangeSelect,
    handleReservationSubmit,
    handlePrevMonth,
    handleNextMonth,
    handleToday,
    searchClientsQuery,
    showNotification,
    
    // Utilities
    setNotification,
  };
};
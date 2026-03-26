// hooks/useReservationModal.js
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { reservationsApi } from "../../../../api/hotel/reservations.api";
import { roomsApi } from "../../../../api/hotel/rooms.api";

export const useReservationModal = (editingReservation, newReservation) => {
  const today = new Date().toISOString().split('T')[0];
  const isEditMode = !!editingReservation;
  
  // ==================== ÉTATS ====================
  const [step, setStep] = useState(isEditMode ? 2 : 1);
  const [loading, setLoading] = useState(false);
  const [searchCriteria, setSearchCriteria] = useState({
    dateArrivee: newReservation?.dateArrivee || today,
    dateDepart: newReservation?.dateDepart || '',
    nombrePersonnes: newReservation?.personnes || 1,
    typeChambre: '',
    budgetMax: ''
  });
  const [availableRooms, setAvailableRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(
    isEditMode ? newReservation.chambre : null
  );
  const [notes, setNotes] = useState(newReservation?.notes || '');

  // ==================== QUERY TYPES DE CHAMBRES ====================
  const { data: roomTypes = [], isLoading: loadingTypes } = useQuery({
    queryKey: ['roomTypes'],
    queryFn: roomsApi.getRoomTypes,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // ==================== EFFETS ====================
  useEffect(() => {
    if (isEditMode) {
      setSearchCriteria(prev => ({
        ...prev,
        dateArrivee: newReservation.dateArrivee,
        dateDepart: newReservation.dateDepart,
        nombrePersonnes: newReservation.personnes
      }));
    }
  }, [isEditMode, newReservation]);

  // ==================== HANDLERS ====================
  const updateCriteria = useCallback((field, value) => {
    setSearchCriteria(prev => ({ ...prev, [field]: value }));
  }, []);

  const searchAvailableRooms = useCallback(async () => {
    if (!searchCriteria.dateArrivee || !searchCriteria.dateDepart) {
      toast.warning('⚠️ Veuillez sélectionner les dates');
      return;
    }

    setLoading(true);
    
    try {
      const paramsObject = {
        date_debut: searchCriteria.dateArrivee,
        date_fin: searchCriteria.dateDepart,
      };

      if (searchCriteria.nombrePersonnes) {
        paramsObject.nombre_personnes = searchCriteria.nombrePersonnes;
      }
      
      if (searchCriteria.typeChambre) {
        paramsObject.type_chambre = searchCriteria.typeChambre;
      }
      
      if (searchCriteria.budgetMax) {
        paramsObject.budget_max = searchCriteria.budgetMax;
      }

      const params = new URLSearchParams(paramsObject);
      const response = await reservationsApi.getAvailableChambresIntern(params);
      if (response.success) {
        setAvailableRooms(response.data);
        
        if (response.data.length === 0) {
          toast.info('ℹ️ Aucune chambre disponible pour ces critères');
        } else {
          toast.success(`✅ ${response.data.length} chambre(s) trouvée(s)`);
        }
      }
    } catch (error) {
      console.error('Erreur recherche:', error);
      const message = error.response?.data?.message || 'Erreur lors de la recherche';
      toast.error(`❌ ${message}`);
    } finally {
      setLoading(false);
    }
  }, [searchCriteria]);

  const handleRoomSelection = useCallback((room) => {
    setSelectedRoom(room);
  }, []);

  const handleNotesChange = useCallback((value) => {
    setNotes(value);
  }, []);

  const goToStep = useCallback((stepNumber) => {
    setStep(stepNumber);
  }, []);

  const canProceedToStep2 = useMemo(() => {
    return !!selectedRoom;
  }, [selectedRoom]);

  const canProceedToStep3 = useMemo(() => {
    return !!(
      newReservation.client.nom &&
      newReservation.client.prenom &&
      newReservation.client.email &&
      newReservation.client.telephone
    );
  }, [newReservation]);

  const buildReservationData = useCallback(() => {
    return {
      chambre_id: selectedRoom?.chambre_id,
      client: newReservation.client,
      reservation: {
        date_debut: searchCriteria.dateArrivee,
        date_fin: searchCriteria.dateDepart,
        nombre_personnes: searchCriteria.nombrePersonnes,
        nombre_nuits: selectedRoom?.nights,
        montant_total: selectedRoom?.prix?.total_ttc,
        notes: notes
      },
      personnes: searchCriteria.nombrePersonnes
    };
  }, [selectedRoom, newReservation, searchCriteria, notes]);

  // ==================== RETOUR ====================
  return {
    // États
    step,
    loading,
    loadingTypes,
    searchCriteria,
    availableRooms,
    selectedRoom,
    notes,
    roomTypes,
    isEditMode,
    today,
    
    // Handlers
    updateCriteria,
    searchAvailableRooms,
    handleRoomSelection,
    handleNotesChange,
    goToStep,
    
    // Validation
    canProceedToStep2,
    canProceedToStep3,
    
    // Data builder
    buildReservationData,
  };
};
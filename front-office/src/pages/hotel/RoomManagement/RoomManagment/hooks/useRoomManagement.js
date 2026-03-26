// hooks/useRoomManagement.js
import { useState, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useApiMutation } from './useApiMutation';
import { useModal } from '../../../../../hooks/useModal';
import { usePagination } from '../../../../../hooks/usePagination';
import { useSearchFilter } from '../../../../../hooks/useSearchFilter';
import { roomsApi } from '../../../../../api/hotel/rooms.api';
import { useAuth } from '../../../../../hooks/useAuth';

// ==================== CONSTANTES ====================
const INITIAL_FORM_STATE = {
  numero_chambre: "",
  type_chambre_id: "",
  capacite: 2,
  prix_nuitee: 0,
  superficie: 0,
  equipements: [],
  statut: "disponible",
  images: [],
  existingImages: [],
  deletedImages: [],
};

const STATUT_COLORS = {
  'disponible': 'bg-green-100 text-green-800 border-green-200',
  'reservee': 'bg-blue-100 text-blue-800 border-blue-200',
  'occupée': 'bg-orange-100 text-orange-800 border-orange-200',
  'maintenance': 'bg-red-100 text-red-800 border-red-300',
  'nettoyage': 'bg-red-100 text-red-800 border-red-200'
};

export const useRoomManagement = () => {
  // ==================== HOOKS ====================
  const { user } = useAuth();
  const roomModal = useModal();
  const { searchTerm, filterValue, setSearchTerm, setFilterValue, filterData } = useSearchFilter();
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);

  // ==================== QUERIES ====================
  const { data: rooms = [], isLoading: loadingRooms } = useQuery({
    queryKey: ["rooms"],
    queryFn: roomsApi.getRooms,
    staleTime: 30000, // 30s cache
  });

  const { data: typesChambre = [], isLoading: loadingTypes } = useQuery({
    queryKey: ["roomTypes"],
    queryFn: roomsApi.getRoomTypes,
    staleTime: 5 * 60 * 1000, // 5min cache
  });

  const { data: equipements = [], isLoading: loadingEquipments } = useQuery({
    queryKey: ["equipments"],
    queryFn: roomsApi.getRoomEquipments,
    staleTime: 10 * 60 * 1000, // 10min cache
  });

  // ==================== DONNÉES DÉRIVÉES ====================
  const filteredRooms = useMemo(
    () => filterData(rooms, ['numero_chambre', 'type_chambre.nom'], 'statut'),
    [rooms, filterData]
  );

  const stats = useMemo(() => ({
    total: rooms.length,
    available: rooms.filter(r => r.statut === "disponible").length,
    occupied: rooms.filter(r => r.statut === "occupée").length,
    maintenance: rooms.filter(r => r.statut === "maintenance").length,
  }), [rooms]);

  // ==================== PAGINATION ====================
  const pagination = usePagination({
    items: filteredRooms,
    itemsPerPage: 10,
    initialPage: 1,
  });

  // ==================== MUTATIONS ====================
  const createMutation = useApiMutation({
    mutationFn: roomsApi.createRoom,
    successMessage: "🎉 Chambre ajoutée avec succès !",
    errorMessage: "❌ Erreur lors de l'ajout de la chambre",
    invalidateQueries: [['rooms']],
    onSuccess: () => {
      roomModal.close();
      setFormData(INITIAL_FORM_STATE);
    }
  });

  const updateMutation = useApiMutation({
    mutationFn: ({ id, data }) => roomsApi.updateRoom(id, data),
    successMessage: "✅ Chambre mise à jour avec succès !",
    errorMessage: "❌ Erreur lors de la mise à jour",
    invalidateQueries: [['rooms']],
    onSuccess: () => {
      roomModal.close();
      setFormData(INITIAL_FORM_STATE);
    }
  });

  const deleteMutation = useApiMutation({
    mutationFn: roomsApi.deleteRoom,
    successMessage: "🗑️ Chambre supprimée avec succès !",
    errorMessage: "❌ Erreur lors de la suppression",
    invalidateQueries: [['rooms']]
  });

  // ==================== HANDLERS ====================
  const handleAddRoom = useCallback(() => {
    setFormData({
      ...INITIAL_FORM_STATE,
      type_chambre_id: typesChambre[0]?.id || ""
    });
    roomModal.open();
  }, [typesChambre, roomModal]);

  const handleEditRoom = useCallback((room) => {
    setFormData({
      numero_chambre: room.numero_chambre,
      type_chambre_id: room.type_chambre.id,
      capacite: room.capacite,
      prix_nuitee: room.prix_nuitee,
      superficie: room.superficie || 0,
      equipements: room.equipements.map(e => e.id),
      statut: room.statut,
      images: [],
      existingImages: room.images || [],
      deletedImages: [],
    });
    roomModal.open(room);
  }, [roomModal]);

  const handleRemoveExistingImage = useCallback((imageId) => {
    setFormData(prev => ({
      ...prev,
      existingImages: prev.existingImages.filter(img => img.id !== imageId),
      deletedImages: [...prev.deletedImages, imageId]
    }));
  }, []);

  const handleDeleteRoom = useCallback((roomId) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette chambre ?")) {
      deleteMutation.mutate(roomId);
    }
  }, [deleteMutation]);

  const handleEquipmentToggle = useCallback((id) => {
    setFormData(prev => ({
      ...prev,
      equipements: prev.equipements.includes(id)
        ? prev.equipements.filter(e => e !== id)
        : [...prev.equipements, id]
    }));
  }, []);

  const buildFormData = useCallback(() => {
    const formDataToSend = new FormData();
    
    // Champs de base
    formDataToSend.append('numero_chambre', formData.numero_chambre);
    formDataToSend.append('type_chambre_id', parseInt(formData.type_chambre_id));
    formDataToSend.append('capacite', parseInt(formData.capacite));
    formDataToSend.append('prix_nuitee', parseFloat(formData.prix_nuitee));
    formDataToSend.append('superficie', parseFloat(formData.superficie || 0));
    formDataToSend.append('statut', formData.statut);
    formDataToSend.append('idHotel', user.idHotel);

    // Équipements
    formData.equipements.forEach((eq, i) => {
      formDataToSend.append(`equipements[${i}]`, eq);
    });

    // Nouvelles images
    if (formData.images?.length > 0) {
      formData.images.forEach((file) => {
        if (file instanceof File) {
          formDataToSend.append('images[]', file);
        }
      });
    }

    // Images existantes (uniquement en mode édition)
    if (roomModal.modalData && formData.existingImages?.length > 0) {
      formData.existingImages.forEach((img, i) => {
        formDataToSend.append(`existing_images[${i}]`, img.id);
      });
    }

    // Images à supprimer
    if (formData.deletedImages?.length > 0) {
      formData.deletedImages.forEach((id, i) => {
        formDataToSend.append(`deleted_images[${i}]`, id);
      });
    }

    return formDataToSend;
  }, [formData, user.idHotel, roomModal.modalData]);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();

    const formDataToSend = buildFormData();

    if (roomModal.modalData) {
      updateMutation.mutate({
        id: roomModal.modalData.chambre_id,
        data: formDataToSend,
      });
    } else {
      createMutation.mutate(formDataToSend);
    }
  }, [buildFormData, roomModal.modalData, updateMutation, createMutation]);

  const updateField = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  // ==================== EXPORTATIONS ====================
  const handleExport = useCallback(async (type, filters = {}) => {
    try {
      const exportFn = type === 'excel' ? roomsApi.exportRoomsExcel : roomsApi.exportRoomsPdf;
      const extension = type === 'excel' ? 'xlsx' : 'pdf';
      
      const file = await exportFn(filters);
      
      if (file) {
        const url = window.URL.createObjectURL(new Blob([file]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `chambres-${new Date().toISOString().split('T')[0]}.${extension}`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        
        toast.success(`📊 Export ${type.toUpperCase()} réussi !`);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          err.message || 
                          `Erreur lors de l'export ${type.toUpperCase()}`;
      toast.error(errorMessage);
    }
  }, []);

  const exportExcel = useCallback((filters) => handleExport('excel', filters), [handleExport]);
  const exportPDF = useCallback((filters) => handleExport('pdf', filters), [handleExport]);

  // ==================== UTILITAIRES ====================
  const getStatutColor = useCallback((statut) => {
    return STATUT_COLORS[statut] || 'bg-gray-100 text-gray-800';
  }, []);

  // ==================== RETOUR ====================
  return {
    // Données
    rooms: pagination.paginatedItems,
    filteredRooms,
    stats,
    typesChambre,
    equipements,
    
    // États de chargement
    isLoading: loadingRooms,
    loadingTypes,
    loadingEquipments,
    
    // États UI
    roomModal,
    formData,
    
    // Actions
    handleAddRoom,
    handleEditRoom,
    handleDeleteRoom,
    handleSubmit,
    updateField,
    handleEquipmentToggle,
    handleRemoveExistingImage,
    
    // Filtres
    searchTerm,
    filterValue,
    setSearchTerm,
    setFilterValue,

    // Exportation
    exportPDF,
    exportExcel,
    
    // Pagination
    pagination: {
      ...pagination,
      paginatedItems: pagination.paginatedItems,
    },
    
    // Utilitaires
    getStatutColor,
    
    // États mutations
    isSaving: createMutation.isPending || updateMutation.isPending,
  };
};
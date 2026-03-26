import { useHotelQueries } from './useHotelInfo/useHotelQueries';
import { useHotelMutations } from './useHotelInfo/useHotelMutations';
import { useHotelState } from './useHotelInfo/useHotelState';
import { useHotelHandlers } from './useHotelInfo/useHotelHandlers';

export const useHotelInfo = () => {
  // ✅ QUERIES
  const { 
    hotelInfoQuery, 
    optionsQuery, 
    completionStatsQuery 
  } = useHotelQueries();

  // ✅ ÉTATS
  const state = useHotelState(hotelInfoQuery.data, optionsQuery.data);

  // ✅ MUTATIONS
  const mutations = useHotelMutations(state.setLocalHotelData, state.setIsEditing);

  // ✅ HANDLERS
  const handlers = useHotelHandlers(state, mutations, state.originalDataRef);

  // ✅ RETURN UNIFIÉ
  return {
    // Données
    hotelData: state.localHotelData,
    equipementsList: state.equipementsList,
    servicesList: state.servicesList,
    photos: state.photos,
    completionStats: completionStatsQuery.data || {},

    // États
    isEditing: state.isEditing,
    isLoading: hotelInfoQuery.isLoading,
    error: hotelInfoQuery.error,
    selectedEquipements: state.selectedEquipements,
    selectedServices: state.selectedServices,
    lightboxOpen: state.lightboxOpen,
    currentImageIndex: state.currentImageIndex,
    uploadProgress: state.uploadProgress,
    hasUnsavedChanges: state.hasUnsavedChanges,
    modifiedFields: Array.from(state.modifiedFields),
    isCompletionModalOpen: state.isCompletionModalOpen,

    // Statuts mutations
    isSaving: mutations.updateMutation.isPending,
    isUploading: mutations.uploadPhotoMutation.isPending,

    // Handlers
    ...handlers,
    setSelectedEquipements: state.setSelectedEquipements,
    setSelectedServices: state.setSelectedServices,

    // Actions UI
    openLightbox: (index) => {
      if (!state.isEditing) {
        state.setCurrentImageIndex(index);
        state.setLightboxOpen(true);
      }
    },
    closeLightbox: () => state.setLightboxOpen(false),
    navigateLightbox: (direction) => {
      state.setCurrentImageIndex(prev => {
        if (direction === 'prev') {
          return prev === 0 ? state.photos.length - 1 : prev - 1;
        }
        return prev === state.photos.length - 1 ? 0 : prev + 1;
      });
    },
    openCompletionModal: () => state.setIsCompletionModalOpen(true),
    closeCompletionModal: () => state.setIsCompletionModalOpen(false),

    // Actions globales
    toggleEditing: () => state.setIsEditing(prev => !prev),
    refetch: hotelInfoQuery.refetch,
    setIsEditing: state.setIsEditing
  };
};
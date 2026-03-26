import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { hotelInfoApi } from '../../../../../api/hotel/hotelInfo.api';
import { QUERY_KEYS } from './constants';

export const useHotelMutations = (setLocalHotelData, setEditingState) => {
  const queryClient = useQueryClient();

  // ✅ MUTATION : Mise à jour des informations
  const updateMutation = useMutation({
    mutationFn: (updatedData) => hotelInfoApi.updateHotelInfo(updatedData),
    onSuccess: (response) => {
      toast.success("Mise à jour effectuée ✔");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.HOTEL_INFO });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.COMPLETION_STATS });
      
      if (setEditingState) {
        setEditingState(false);
      }
    },
    onError: (error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(QUERY_KEYS.HOTEL_INFO, context.previousData);
        setLocalHotelData(context.previousData);
      }
      toast.error(error?.message || "Erreur lors de la mise à jour ❌");
    }
  });

  // ✅ MUTATION : Upload de photos
  const uploadPhotoMutation = useMutation({
    mutationFn: async ({ file, onProgress }) => {
      return hotelInfoApi.uploadPhoto(file, onProgress);
    },
    onSuccess: (response, { file }) => {
      if (response?.data?.photo) {
        queryClient.setQueryData(QUERY_KEYS.HOTEL_INFO, (old) => ({
          ...old,
          images: [...(old.images || []), response.data.photo]
        }));
        toast.success(`📸 Photo "${file.name}" uploadée avec succès !`);
      }
    },
    onError: (error, { file }) => {
      toast.error(error.response?.data?.message || `Erreur lors de l'upload de "${file.name}"`);
    }
  });

  // ✅ MUTATION : Suppression de photos
  const deletePhotoMutation = useMutation({
    mutationFn: (photoId) => hotelInfoApi.deletePhoto(photoId),
    onSuccess: (_, photoId) => {
      queryClient.setQueryData(QUERY_KEYS.HOTEL_INFO, (old) => ({
        ...old,
        images: old.images?.filter(img => img.id !== photoId) || []
      }));
      toast.success("🗑️ Photo supprimée avec succès");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Erreur lors de la suppression");
    }
  });

  return {
    updateMutation,
    uploadPhotoMutation,
    deletePhotoMutation
  };
};
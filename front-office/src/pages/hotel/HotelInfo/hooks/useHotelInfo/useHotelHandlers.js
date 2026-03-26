import { useCallback } from 'react';
import { toast } from 'react-toastify';
import { UPLOAD_CONFIG, SPECIAL_FIELDS } from './constants';

export const useHotelHandlers = (
  state,
  mutations,
  originalDataRef
) => {
  const {
    localHotelData,
    selectedEquipements,
    selectedServices,
    setLocalHotelData,
    setSelectedEquipements,
    setSelectedServices,
    setUploadProgress,
    setIsEditing,
    setHasUnsavedChanges,
    setModifiedFields,
    setIsCompletionModalOpen
  } = state;

  const { updateMutation, uploadPhotoMutation, deletePhotoMutation } = mutations;

  // ✅ HANDLER : Changement d'input
  const handleInputChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    
    setLocalHotelData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // ✅ GESTION SPÉCIALE POUR LES ANIMAUX
    if (name === 'animaux_acceptes' && !checked) {
      setLocalHotelData(prev => ({
        ...prev,
        frais_animaux: null
      }));
    }
  }, [setLocalHotelData]);

  // ✅ HANDLER : Sauvegarde principale
  const handleSave = useCallback(() => {
    if (!localHotelData || !state.hasUnsavedChanges || updateMutation.isPending) return;

    const payload = buildFormData(localHotelData, selectedEquipements, selectedServices);
    updateMutation.mutate(payload);
    
    // ✅ RÉINITIALISER LES ÉTATS DE MODIFICATION
    setHasUnsavedChanges(false);
    setModifiedFields(new Set());
  }, [localHotelData, selectedEquipements, selectedServices, state.hasUnsavedChanges, updateMutation, setHasUnsavedChanges, setModifiedFields]);

  // ✅ HANDLER : Sauvegarde depuis modal
// ✅ HANDLER : Sauvegarde depuis modal
const handleSaveFromModal = useCallback((modalData) => {  
  const mergedData = { ...localHotelData, ...modalData };
  setLocalHotelData(mergedData);
  
  const payload = buildFormData(modalData, selectedEquipements, selectedServices);  
  updateMutation.mutate(payload);
  
  // ✅ RÉINITIALISER LES ÉTATS
  setHasUnsavedChanges(false);
  setModifiedFields(new Set());
  setIsCompletionModalOpen(false);
}, [localHotelData, selectedEquipements, selectedServices, setLocalHotelData, updateMutation, setHasUnsavedChanges, setModifiedFields, setIsCompletionModalOpen]);

  // ✅ HANDLER : Annulation
  const handleCancel = useCallback(() => {
    setLocalHotelData(originalDataRef.current);
    setSelectedEquipements(originalDataRef.current?.equipements?.map(eq => eq.id) || []);
    setSelectedServices(originalDataRef.current?.services?.map(srv => srv.id) || []);
    setHasUnsavedChanges(false);
    setModifiedFields(new Set());
    setIsEditing(false);
  }, [originalDataRef, setLocalHotelData, setSelectedEquipements, setSelectedServices, setHasUnsavedChanges, setModifiedFields, setIsEditing]);

  // ✅ HANDLER : Upload photo
  const handlePhotoUpload = useCallback((e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    files.forEach(file => {
      if (!validateFile(file)) return;

      uploadPhotoMutation.mutate({
        file,
        onProgress: (event) => {
          const percent = Math.round((event.loaded * 100) / event.total);
          setUploadProgress(prev => ({
            ...prev,
            [file.name]: percent,
          }));
        }
      });
    });

    e.target.value = "";
  }, [uploadPhotoMutation, setUploadProgress]);

  // ✅ HANDLER : Suppression photo
  const handlePhotoDelete = useCallback((photoId) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette photo ?")) {
      deletePhotoMutation.mutate(photoId);
    }
  }, [deletePhotoMutation]);

  return {
    handleInputChange,
    handleSave,
    handleSaveFromModal,
    handleCancel,
    handlePhotoUpload,
    handlePhotoDelete
  };
};

// ✅ UTILITAIRE : Construction FormData
const buildFormData = (data, equipements, services) => {
  const payload = new FormData();
  
  // Champs principaux
  Object.keys(data).forEach(key => {
    const value = data[key];
    if (value !== null && value !== undefined && value !== '') {
      if (SPECIAL_FIELDS.BOOLEAN.includes(key)) {
        payload.append(key, value ? '1' : '0');
      } else if (SPECIAL_FIELDS.ARRAY.includes(key) && Array.isArray(value)) {
        value.forEach(item => payload.append(`${key}[]`, item));
      } else {
        payload.append(key, value);
      }
    }
  });

  // Relations
  equipements.forEach(eq => payload.append("equipements[]", eq));
  services.forEach(srv => payload.append("services[]", srv));

  return payload;
};

// ✅ UTILITAIRE : Validation fichier
const validateFile = (file) => {
  if (!UPLOAD_CONFIG.ALLOWED_TYPES.includes(file.type)) {
    toast.error("⚠️ Format non supporté. Utilisez JPG, PNG ou WEBP.");
    return false;
  }
  if (file.size > UPLOAD_CONFIG.MAX_FILE_SIZE) {
    toast.error("⚠️ Taille maximale de 5 Mo dépassée.");
    return false;
  }
  return true;
};
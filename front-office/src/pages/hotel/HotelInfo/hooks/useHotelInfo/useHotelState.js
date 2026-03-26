import { useState, useEffect, useRef, useMemo } from 'react';
import { isEqual, deepClone } from '../../../../../utils/helpers/validation';

export const useHotelState = (queryData, optionsData) => {
  // ✅ RÉFÉRENCES
  const originalDataRef = useRef(null);
  const autoSaveTimeoutRef = useRef(null);

  // ✅ ÉTATS PRINCIPAUX
  const [isEditing, setIsEditing] = useState(false);
  const [localHotelData, setLocalHotelData] = useState(null);
  const [selectedEquipements, setSelectedEquipements] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [uploadProgress, setUploadProgress] = useState({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [modifiedFields, setModifiedFields] = useState(new Set());
  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState(false);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(false);

  // ✅ DONNÉES DÉRIVÉES
  const derivedData = useMemo(() => ({
    equipementsList: optionsData?.equipements || [],
    servicesList: optionsData?.services || [],
    photos: queryData?.images || []
  }), [optionsData, queryData]);

  // ✅ INITIALISATION
  useEffect(() => {
    if (queryData && !localHotelData) {
      setLocalHotelData(queryData);
      setSelectedEquipements(queryData.equipements?.map(eq => eq.id) || []);
      setSelectedServices(queryData.services?.map(srv => srv.id) || []);
      
      if (!originalDataRef.current) {
        originalDataRef.current = deepClone(queryData);
      }
    }
  }, [queryData, localHotelData]);

  // ✅ DÉTECTION DES MODIFICATIONS
  useEffect(() => {
    if (localHotelData && originalDataRef.current) {
      const hasDataChanges = !isEqual(localHotelData, originalDataRef.current);
      const hasRelationChanges = 
        !isEqual(selectedEquipements, originalDataRef.current.equipements?.map(e => e.id) || []) ||
        !isEqual(selectedServices, originalDataRef.current.services?.map(s => s.id) || []);

      const hasChanges = hasDataChanges || hasRelationChanges;
      setHasUnsavedChanges(hasChanges);

      if (hasChanges) {
        const changedFields = detectChangedFields(localHotelData, originalDataRef.current);
        setModifiedFields(changedFields);
      } else {
        setModifiedFields(new Set());
      }
    }

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [localHotelData, selectedEquipements, selectedServices]);

  return {
    // États
    isEditing,
    localHotelData,
    selectedEquipements,
    selectedServices,
    lightboxOpen,
    currentImageIndex,
    uploadProgress,
    hasUnsavedChanges,
    modifiedFields,
    isCompletionModalOpen,
    autoSaveEnabled,

    // Setters
    setIsEditing,
    setLocalHotelData,
    setSelectedEquipements,
    setSelectedServices,
    setLightboxOpen,
    setCurrentImageIndex,
    setUploadProgress,
    setHasUnsavedChanges,
    setModifiedFields,
    setIsCompletionModalOpen,
    setAutoSaveEnabled,

    // Données dérivées
    ...derivedData,

    // Références
    originalDataRef
  };
};

// ✅ UTILITAIRE : Détection des champs modifiés
const detectChangedFields = (currentData, originalData) => {
  const changedFields = new Set();
  Object.keys(currentData).forEach(key => {
    if (!isEqual(currentData[key], originalData[key])) {
      changedFields.add(key);
    }
  });
  return changedFields;
};
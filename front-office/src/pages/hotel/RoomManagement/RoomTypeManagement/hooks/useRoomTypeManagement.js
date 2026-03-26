// components/hotel/RoomManagement/RoomTypeManagement/hooks/useRoomTypeManagement.js
import { useState, useEffect, useMemo, useCallback } from 'react';
import { toast } from 'react-toastify';
import {roomsApi} from '../../../../../api/hotel/rooms.api';
import { useModal } from '../../../../../hooks/useModal';
import { usePagination } from '../../../../../hooks/usePagination';

const INITIAL_FORM_DATA = {
  nom: '',
  description: '',
  capacite_max: 2,
  prix_base: '',
  ordre_affichage: 5,
  image: null,
  image_preview: null,
  existing_image: null,
};

export const useRoomTypeManagement = () => {
  // ==================== ÉTATS ====================
  const [roomTypes, setRoomTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);
  const [stats, setStats] = useState({totalTypes: 0,totalRooms: 0,avgPrice: '0.00',maxCapacity: 0,});
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [selectedRoomType, setSelectedRoomType] = useState(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const detailModal = useModal(); 
  
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('ordre_affichage'); // ordre_affichage, nom, prix_base, capacite_max

  const roomTypeModal = useModal();

  // ==================== CHARGEMENT INITIAL ====================
    useEffect(() => {
    loadRoomTypes();
    loadStats(); // 🆕
    }, []);

  const loadRoomTypes = async () => {
    try {
      setIsLoading(true);
      const data = await roomsApi.getRoomTypesListe();
      setRoomTypes(data);
    } catch (error) {
      console.error('Erreur chargement types:', error);
      toast.error('Erreur lors du chargement des types de chambres');
    } finally {
      setIsLoading(false);
    }
  };

  // ==================== FILTRAGE ET TRI ====================
  const filteredRoomTypes = useMemo(() => {
    let filtered = [...roomTypes];

    // Recherche
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(type =>
        type.nom.toLowerCase().includes(term) ||
        (type.description && type.description.toLowerCase().includes(term))
      );
    }

    // Tri
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'nom':
          return a.nom.localeCompare(b.nom);
        case 'prix_base':
          return (b.prix_base || 0) - (a.prix_base || 0);
        case 'capacite_max':
          return (b.capacite_max || 0) - (a.capacite_max || 0);
        case 'ordre_affichage':
        default:
          return (a.ordre_affichage || 0) - (b.ordre_affichage || 0);
      }
    });

    return filtered;
  }, [roomTypes, searchTerm, sortBy]);

  // ==================== STATISTIQUES ====================
    const loadStats = async () => {
    try {
        setIsLoadingStats(true);
        const statsData = await roomsApi.getRoomTypesStats();
        setStats(statsData);
    } catch (error) {
        console.error('Erreur chargement stats:', error);
    } finally {
        setIsLoadingStats(false);
    }
    };

  // ==================== PAGINATION ====================
  const pagination = usePagination({
    items: filteredRoomTypes,
    itemsPerPage: 12,
  });

  // ==================== GESTION DU FORMULAIRE ====================
  const updateField = useCallback((field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const handleImageChange = useCallback((e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('L\'image ne doit pas dépasser 5 MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          image: file,
          image_preview: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleRemoveImage = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      image: null,
      image_preview: null,
      existing_image: null
    }));
  }, []);

  // ==================== ACTIONS CRUD ====================
  const handleAddRoomType = useCallback(() => {
    setFormData(INITIAL_FORM_DATA);
    roomTypeModal.open();
  }, [roomTypeModal]);

  const handleEditRoomType = useCallback((roomType) => {
    setFormData({
      id: roomType.id,
      nom: roomType.nom || '',
      description: roomType.description || '',
      capacite_max: roomType.capacite_max || 2,
      prix_base: roomType.prix_base || '',
      ordre_affichage: roomType.ordre_affichage || 5,
      image: null,
      image_preview: null,
      existing_image: roomType.image_path || null,
    });
    roomTypeModal.open(roomType);
  }, [roomTypeModal]);

  const handleDeleteRoomType = useCallback(async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce type de chambre ?')) {
      return;
    }

    try {
      setIsDeleting(id);
      await roomsApi.deleteRoomType(id);
      
      setRoomTypes(prev => prev.filter(type => type.id !== id));
      toast.success('Type de chambre supprimé avec succès');
    } catch (error) {
      console.error('Erreur suppression:', error);
      const message = error.response?.data?.message || 'Erreur lors de la suppression';
      toast.error(message);
    } finally {
      setIsDeleting(null);
    }
    loadStats();
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.nom.trim()) {
      toast.error('Le nom est requis');
      return;
    }

    if (formData.capacite_max < 1 || formData.capacite_max > 20) {
      toast.error('La capacité doit être entre 1 et 20 personnes');
      return;
    }

    try {
      setIsSaving(true);

      // Préparer FormData
      const submitData = new FormData();
      submitData.append('nom', formData.nom.trim());
      submitData.append('description', formData.description.trim() || '');
      submitData.append('capacite_max', formData.capacite_max);
      submitData.append('prix_base', formData.prix_base || 0);
      submitData.append('ordre_affichage', formData.ordre_affichage);

      if (formData.image) {
        submitData.append('image', formData.image);
      }

      let result;
      if (formData.id) {
        // Mise à jour
        submitData.append('_method', 'PUT');
        result = await roomsApi.updateRoomType(formData.id, submitData);
        
        setRoomTypes(prev => prev.map(type => 
          type.id === formData.id ? result : type
        ));
        
        toast.success('Type de chambre modifié avec succès');
      } else {
        // Création
        result = await roomsApi.createRoomType(submitData);
        
        setRoomTypes(prev => [...prev, result]);
        
        toast.success('Type de chambre créé avec succès');
      }

      roomTypeModal.close();
      setFormData(INITIAL_FORM_DATA);
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      const message = error.response?.data?.message || 'Erreur lors de la sauvegarde';
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
    loadStats();
  }, [formData, roomTypeModal]);

  // ==================== ACTION APERÇU (Détail d'une type)====================
  const handleViewDetails = useCallback(async (id) => {
    try {
      setIsDetailLoading(true);
      detailModal.open();
      const detailData = await roomsApi.getRoomTypeById(id);
      setSelectedRoomType(detailData);
    } catch (error) {
      console.error('Erreur détails:', error);
      toast.error('Impossible de récupérer les détails');
      detailModal.close();
    } finally {
      setIsDetailLoading(false);
    }
  }, [detailModal]);
  // ==================== RETOUR ====================
  return {
    // Données
    roomTypes,
    filteredRoomTypes,
    stats,
    selectedRoomType,
    detailModal,
    
    
    // États
    isLoading,
    isDetailLoading,
    roomTypeModal,
    formData,
    isLoadingStats, 
    loadStats,
    
    // Actions
    handleAddRoomType,
    handleEditRoomType,
    handleDeleteRoomType,
    handleSubmit,
    updateField,
    handleImageChange,
    handleRemoveImage,
    handleViewDetails,
    
    // Filtres
    searchTerm,
    sortBy,
    setSearchTerm,
    setSortBy,
    
    // Pagination
    pagination,
    
    // États mutations
    isSaving,
    isDeleting,
    
  };
};
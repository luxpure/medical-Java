import { useState, useCallback, useMemo, useEffect } from 'react';
import { BookingEngineAPI } from '../../../../../../../api/Agence/BookingEngine.api';
import { transformServiceData, transformCategoryData } from '../../../../../../../utils/helpers/serviceTransformers';

export const useReservationExtras = (reservation, updateReservation, bookingData) => {
  // États
  const [availableServices, setAvailableServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    lastPage: 1,
    hasMorePages: false,
    perPage: 6
  });
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  // Fetch services depuis l'API
  const fetchHotelServices = useCallback(
    async (page = 1, isLoadMore = false) => {
      if (!bookingData?.hotel.id) {
        setError('ID d\'hôtel manquant');
        setLoading(false);
        return;
      }

      try {
        if (!isLoadMore) setLoading(true);
        else setIsLoadingMore(true);

        setError(null);

        // Construire les paramètres
        const params = {
          per_page: 6,
          onlyActive: true
        };

        // Si une catégorie spécifique est sélectionnée
        if (selectedCategory !== 'all') {
          params.category_id = selectedCategory;
        }

        const response = await BookingEngineAPI.getHotelServices(
          bookingData?.hotel.id,
          page,
          params
        );

        if (response?.status === 'success') {
          // Transformer les services
          const transformedServices = (response.services || []).map(transformServiceData);
          
          // Transformer les catégories
          const transformedCategories = (response.categories || []).map(transformCategoryData);
          // Mettre à jour les services
          setAvailableServices(prev =>
            isLoadMore ? [...prev, ...transformedServices] : transformedServices
          );

          // Mettre à jour les catégories (seulement au premier chargement)
          if (!isLoadMore) {
            setCategories(transformedCategories);
          }

          // Mettre à jour la pagination
          setPagination({
            total: response.pagination?.total || 0,
            lastPage: response.pagination?.last_page || 1,
            hasMorePages: response.pagination?.has_more_pages || false,
            perPage: response.pagination?.per_page || 6
          });

          setCurrentPage(response.pagination?.current_page || 1);
        } else {
          throw new Error('Réponse API invalide');
        }
      } catch (err) {
        console.error('Erreur chargement services:', err);
        setError('Impossible de charger les services. Veuillez réessayer.');
      } finally {
        setLoading(false);
        setIsLoadingMore(false);
      }
    },
    [bookingData?.hotel.id, selectedCategory]
  );

  // Charger au montage et quand la catégorie change
  useEffect(() => {
    fetchHotelServices(1, false);
  }, [selectedCategory, fetchHotelServices]);

  // Charger plus de services
  const loadMoreServices = useCallback(() => {
    if (pagination.hasMorePages && !isLoadingMore) {
      fetchHotelServices(currentPage + 1, true);
    }
  }, [pagination.hasMorePages, isLoadingMore, currentPage, fetchHotelServices]);

  // Services filtrés actifs
  const filteredServices = useMemo(
    () => availableServices.filter(service => service.isActive),
    [availableServices]
  );

  // Toggle service
  const handleServiceToggle = useCallback(
    service => {
      const currentExtras = reservation.services?.extras || [];
      const isSelected = currentExtras.some(extra => extra.id === service.id);

      let updatedExtras;
      if (isSelected) {
        updatedExtras = currentExtras.filter(extra => extra.id !== service.id);
      } else {
        updatedExtras = [
          ...currentExtras,
          {
            id: service.id,
            name: service.name,
            category: service.category,
            categoryName: service.categoryName,
            price: service.price,
            currency: service.currency,
            quantity: 1,
            perPerson: service.perPerson,
            maxQuantity: service.maxQuantity,
            total: service.price
          }
        ];
      }

      const extrasTotal = updatedExtras.reduce(
        (sum, extra) => sum + extra.total,
        0
      );

      updateReservation({
        services: {
          ...reservation.services,
          extras: updatedExtras
        },
        pricing: {
          ...reservation.pricing,
          extrasTotal
        }
      });
    },
    [reservation, updateReservation]
  );

  // Update quantity
  const updateServiceQuantity = useCallback(
    (serviceId, delta) => {
      const updatedExtras = (reservation.services?.extras || []).map(extra => {
        if (extra.id === serviceId) {
          const newQuantity = Math.max(
            1,
            Math.min(extra.quantity + delta, extra.maxQuantity || 10)
          );
          return {
            ...extra,
            quantity: newQuantity,
            total: extra.price * newQuantity
          };
        }
        return extra;
      });

      const extrasTotal = updatedExtras.reduce((sum, extra) => sum + extra.total, 0);

      updateReservation({
        services: {
          ...reservation.services,
          extras: updatedExtras
        },
        pricing: {
          ...reservation.pricing,
          extrasTotal
        }
      });
    },
    [reservation, updateReservation]
  );

  // Statistiques
  const statistics = useMemo(
    () => ({
      totalAvailable: filteredServices.length,
      totalSelected: reservation.services?.extras?.length || 0,
      selectedTotal: (reservation.services?.extras || []).reduce(
        (sum, extra) => sum + extra.total,
        0
      ),
      insuranceTotal: reservation.services?.insurance ? 45 : 0,
      categoriesCount: categories.length
    }),
    [filteredServices, reservation.services, categories]
  );

  // Format currency
  const formatCurrency = (amount, currency = 'MAD') => {
    return `${amount.toLocaleString('fr-MA')} ${currency}`;
  };

  return {
    // États
    availableServices,
    categories,
    loading,
    error,
    selectedCategory,
    currentPage,
    totalPages: pagination.lastPage,
    totalServices: pagination.total,
    hasMorePages: pagination.hasMorePages,
    isLoadingMore,
    filteredServices,
    statistics,

    // Actions
    setSelectedCategory,
    fetchHotelServices,
    loadMoreServices,
    handleServiceToggle,
    updateServiceQuantity,

    // Utilitaires
    formatCurrency
  };
};
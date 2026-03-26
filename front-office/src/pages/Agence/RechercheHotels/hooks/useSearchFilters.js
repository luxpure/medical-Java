import { useState,useEffect, useCallback } from 'react';
export const useSearchFilters = () => {
  const getInitialParams = useCallback(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfterTomorrow = new Date();
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
    
    return {
      destination: '',
      check_in: '',
      check_out: '',
      adults: 2,
      children: 0
    };
  }, []);

  const [searchParams, setSearchParams] = useState(getInitialParams);
  const [filters, setFilters] = useState({
    prixMin: 0,
    prixMax: 5000,
    equipements: [],
    noteMin: 0,
    typeChambre: [],
    distanceMax: null,
    politiqueAnnulation: []
  });
  // ✅ Charger les paramètres sauvegardés UNIQUEMENT au premier montage
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (!isInitialized) {
      const saved = localStorage.getItem('hotelSearchParams');
      if (saved) {
        try {
          const parsedParams = JSON.parse(saved);
          setSearchParams(parsedParams);
        } catch (e) {
          console.error('Erreur parsing localStorage:', e);
        }
      }
      setIsInitialized(true);
    }
  }, [isInitialized]);

  // Sauvegarder les paramètres quand ils changent
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('hotelSearchParams', JSON.stringify(searchParams));
    }
  }, [searchParams, isInitialized]);

  const updateFilter = useCallback((filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  }, []);

  const toggleArrayFilter = useCallback((filterName, value) => {
    setFilters(prev => {
      const currentArray = prev[filterName] || [];
      const newArray = currentArray.includes(value)
        ? currentArray.filter(item => item !== value)
        : [...currentArray, value];
      
      return {
        ...prev,
        [filterName]: newArray
      };
    });
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      prixMin: 0,
      prixMax: 5000,
      equipements: [],
      noteMin: 0,
      typeChambre: [],
      distanceMax: null,
      politiqueAnnulation: []
    });
  }, []);

  const hasSearchParams = useCallback(() => {
    return !!searchParams.destination;
  }, [searchParams.destination]);

  // ✅ Fonction pour réinitialiser complètement
  const clearAllData = useCallback(() => {
    const initialParams = getInitialParams();
    setSearchParams(initialParams);
    resetFilters();
    localStorage.removeItem('hotelSearchParams');
    localStorage.removeItem('lastHotelSearch');
  }, [getInitialParams, resetFilters]);

  return {
    filters,
    searchParams,
    setSearchParams,
    updateFilter,
    toggleArrayFilter,
    resetFilters,
    hasSearchParams,
    clearAllData,
    getInitialParams
  };
};
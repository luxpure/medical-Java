import { useState, useEffect } from 'react';
import { useSearchParams } from "react-router-dom";
import { HotelBooking } from '../../../../api/public/HotelBooking.api';

export const useHotelBooking = (hotelSlug) => {
  const [searchParams, setSearchParams] = useState({
    check_in: '',
    check_out: '',
    adults: 1,
    children: 0
  });
  const [searchParamsURL] = useSearchParams();
  const [hotelData, setHotelData] = useState(null);
  const [chambresDisponibles, setChambresDisponibles] = useState([]);
  //const [searchParams,, setSearchParams,] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);

  // Récupérer le nombre total de personnes
  const getTotalPersons = () => searchParams.adults + searchParams.children;

  // Calculer le nombre de nuits
  const calculateNights = () => {
    if (searchParams.check_in && searchParams.check_out) {
      const checkIn = new Date(searchParams.check_in);
      const checkOut = new Date(searchParams.check_out);
      const diffTime = Math.abs(checkOut - checkIn);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    }
    return 0;
  };
  // Charger les infos de l'hôtel au montage du composant
  useEffect(() => {
    const loadInitialHotelInfo = async () => {
      try {
        setInitialLoading(true);
        const response = await HotelBooking.getHotelBasicInfo(hotelSlug);
        if (response.success) {
          setHotelData(response.data);
        } else {
          setError(response.message);
        }
      } catch (err) {
        console.error('Erreur chargement hôtel:', err);
        setError('Erreur lors du chargement des informations');
      } finally {
        setInitialLoading(false);
      }
    };

    if (hotelSlug) {
      loadInitialHotelInfo();
    }
  }, [hotelSlug]);

  useEffect(() => {
    const check_in = searchParamsURL.get("check_in");
    const check_out = searchParamsURL.get("check_out");
    const adults = searchParamsURL.get("adults");
    const children = searchParamsURL.get("children");

    setSearchParams(prev => ({
      ...prev,
      check_in: check_in || '',
      check_out: check_out || '',
      adults: adults ? parseInt(adults) : 1,
      children: children ? parseInt(children) : 0
    }));
  }, [searchParamsURL]);


  const handleSearch = async () => {
    // Validation
    if (!searchParams.check_in || !searchParams.check_out) {
      setError('Veuillez sélectionner les dates d\'arrivée et de départ');
      return;
    }

    const checkIn = new Date(searchParams.check_in);
    const checkOut = new Date(searchParams.check_out);
    
    if (checkOut <= checkIn) {
      setError('La date de départ doit être après la date d\'arrivée');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await HotelBooking.getHotelDetails(hotelSlug, searchParams);
      
      if (response.success) {
        setHotelData(prev => ({
          ...prev,
          ...response.data.hotel,
          // Si vous voulez être sûr de garder les relations :
          // on ne remplace pas tout l'objet hotel
        }));

        setChambresDisponibles(response.data.available_chambres);
        setShowResults(true);
      } else {
        setError(response.message || 'Erreur lors de la recherche');
      }
    } catch (err) {
      // ...
    } finally {
      setLoading(false);
    }
  };
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({
      ...prev,
      [name]: name === 'adults' || name === 'children' ? parseInt(value) : value
    }));
  };

  return {
    // State
    searchParams,
    hotelData,
    chambresDisponibles,
    showResults,
    loading,
    error,
    initialLoading,
    
    // Functions
    setSearchParams,
    handleInputChange,
    handleSearch,
    getTotalPersons,
    calculateNights,
    setError
  };
};
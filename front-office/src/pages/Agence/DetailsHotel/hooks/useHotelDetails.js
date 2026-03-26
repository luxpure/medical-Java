import { useState, useEffect } from 'react';
import { useParams, useLocation } from "react-router-dom";
import { BookingEngineAPI } from "../../../../api/Agence/BookingEngine.api";

export const useHotelDetails = () => {
  const { hotelSlug } = useParams();
  const location = useLocation();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const searchParams = location.state?.searchParams || {};
  useEffect(() => {
    if (!hotelSlug) return;

    const fetchHotelDetails = async () => {
      try {
        const data = await BookingEngineAPI.getHotelDetails(hotelSlug,searchParams);       
        if (data.success) {
          setHotel(data.data);
        } else {
          setError("Hôtel introuvable");
        }
      } catch (err) {
        console.error("Erreur fetch hotel:", err);
        setError("Erreur serveur");
      } finally {
        setLoading(false);
      }
    };

    fetchHotelDetails();
  }, [hotelSlug, searchParams]);

 

  return { hotel, loading, error };
};
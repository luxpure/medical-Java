import { useState, useEffect } from 'react';

export const useRoomSelection = (searchParams = {}) => { // ✅ Accepter searchParams
  const [selectedRoom, setSelectedRoom] = useState(null);
  // ✅ Initialiser avec searchParams si disponibles
  const [reservationDetails, setReservationDetails] = useState({
    check_in: searchParams.check_in || new Date().toISOString().split('T')[0],
    check_out: searchParams.check_out || new Date(Date.now() + 86400000).toISOString().split('T')[0],
    adults: searchParams.adults || 2,
    children: searchParams.children || 0,
    nombreChambres: 1
  });
  
  // ✅ Synchroniser si searchParams change
  useEffect(() => {
    if (searchParams.check_in || searchParams.check_out) {
      setReservationDetails(prev => ({
        ...prev,
        check_in: searchParams.check_in || prev.check_in,
        check_out: searchParams.check_out || prev.check_out,
        adults: searchParams.adults || prev.adults,
        children: searchParams.children || prev.children
      }));
    }
  }, [searchParams]);
  
  return {
    selectedRoom,
    setSelectedRoom,
    reservationDetails,
    setReservationDetails
  };
};
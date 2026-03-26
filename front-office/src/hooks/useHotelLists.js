import { useEffect, useState } from "react";
import { hotelApi } from "../api/hotel/hotel.api";

export const useHotelLists = () => {
  const [equipements, setEquipements] = useState([]);
  const [services, setServices] = useState([]);
  const [regles, setRegles] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const equipRes = await hotelApi.getEquipements();
        const servRes = await hotelApi.getServices();
        const regleRes = await hotelApi.getReglesMaison();
        setEquipements(equipRes.data.data.equipements || []);
        setServices(servRes.data.data.services || []);
        setRegles(regleRes.data.data.regles_maison || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  return { equipements, services, regles };
};

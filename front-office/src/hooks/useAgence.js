import { useState, useEffect } from 'react';
import { agenceApi } from '../api/Agence/agence.api';

export const useAgence = () => {
  const [agence, setAgence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAgence = async () => {
      try {
        setLoading(true);
        const response = await agenceApi.getAgenceInfo();
        setAgence(response.data.agence);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur de chargement');
        setAgence(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAgence();
  }, []);

  return { agence, loading, error };
};
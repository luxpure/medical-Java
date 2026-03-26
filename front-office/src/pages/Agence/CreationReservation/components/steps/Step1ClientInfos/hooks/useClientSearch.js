import { useState, useCallback, useRef, useEffect } from 'react';
import { ClientAPI } from '../../../../../../../api/Agence/Client.api';

export const useClientSearch = () => {

  // ======================================================
  // ÉTATS
  // ======================================================
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);
  const [recentSearches, setRecentSearches] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);

  const timeoutRef = useRef(null);

  // ======================================================
  // CHARGER LES CLIENTS RÉCENTS (depuis backend)
  // ======================================================
  useEffect(() => {
    const loadRecentClients = async () => {
      try {
        const response = await ClientAPI.getRecentClients(10);

        if (response.success && Array.isArray(response.clients)) {
          setRecentSearches(response.clients);
        } else {
          console.warn("Backend n'a retourné aucun client récent");
        }

      } catch (err) {
        console.error("Erreur chargement clients récents:", err);
      }
    };

    loadRecentClients();
  }, []);

  // ======================================================
  // RECHERCHE SANS DEBOUNCE
  // ======================================================
  const performSearch = useCallback(async (searchTerm, filters = {}) => {

    if (!searchTerm || searchTerm.trim().length < 2) {
      setSearchResults([]);
      return [];
    }

    setIsSearching(true);
    setError(null);

    try {
      const response = await ClientAPI.quickSearch(searchTerm, filters);

      if (response.success) {
        const clients = response.clients || [];
        setSearchResults(clients);
        return clients;
      } else {
        throw new Error(response.message || 'Erreur de recherche');
      }

    } catch (err) {
      console.error('Erreur recherche client:', err);
      setError(err.message || 'Erreur de recherche');
      setSearchResults([]);
      return [];

    } finally {
      setIsSearching(false);
    }
  }, []);

  // ======================================================
  // RECHERCHE AVEC DEBOUNCE (300ms)
  // ======================================================
  const searchClient = useCallback((searchTerm, filters = {}) => {

    // Annuler la recherche en attente
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Lancer une nouvelle recherche
    timeoutRef.current = setTimeout(() => {
      performSearch(searchTerm, filters);
    }, 300);

  }, [performSearch]);

  // ======================================================
  // SÉLECTIONNER UN CLIENT
  // ======================================================
  const selectClient = useCallback((client) => {
    setSelectedClient(client);
    return client;
  }, []);

  // ======================================================
  // RESET
  // ======================================================
  const resetSearch = useCallback(() => {
    setSearchResults([]);
    setSelectedClient(null);
    setError(null);
  }, []);

  // ======================================================
  // NETTOYER LE TIMEOUT AU DÉMONTAGE
  // ======================================================
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // ======================================================
  // RETOUR DU HOOK
  // ======================================================
  return {
    searchResults,
    isSearching,
    error,
    recentSearches,
    selectedClient,

    searchClient,
    selectClient,

    resetSearch,

    // Suppression local only (le backend reste inchangé)
    clearError: () => setError(null),
    clearRecentSearches: () => setRecentSearches([]),
  };
};

export default useClientSearch;

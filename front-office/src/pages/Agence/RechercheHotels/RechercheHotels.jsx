import React, { useState, useMemo } from 'react'; // ❌ RETIRER useEffect
import { Map, List } from 'lucide-react';
import SearchBar from './components/SearchBar';
import SearchFilters from './components/SearchFilters';
import SortOptions from './components/SortOptions';
import HotelsList from './components/HotelsList';
import { useHotelSearch } from './hooks/useHotelSearch';
import { useSearchFilters } from './hooks/useSearchFilters';
import { searchHelpers } from '../../../utils/helpers/searchHelpers';

const RechercheHotels = () => {
  const { 
    hotels, 
    loading, 
    error, 
    searchHotels,
    setHotels 
  } = useHotelSearch();
  
  const { 
    filters, 
    searchParams, 
    setSearchParams, 
    updateFilter, 
    toggleArrayFilter, 
    resetFilters,
    clearAllData, // ✅ Ajouter clearAllData
  } = useSearchFilters();
  
  const [sortBy, setSortBy] = useState('recommande');
  const [viewMode, setViewMode] = useState('list');
  // ✅ GESTION DE LA RECHERCHE (inchangée)
  const handleSearch = async (searchData = null) => {
    const dataToSend = searchData || {
      destination: searchParams.destination,
      check_in: searchParams.dateDebut,
      check_out: searchParams.dateFin,
      adults: searchParams.nombreAdultes,
      children: searchParams.nombreEnfants,
      page: 1,
      limit: 20
    };
    
    await searchHotels(dataToSend);
  };

  // ✅ FILTRAGE ET TRI LOCAL (inchangé)
  const filteredAndSortedHotels = useMemo(() => {
    if (loading) return [];
    
    const filtered = searchHelpers.filterHotels(hotels, {
      ...filters,
      destination: searchParams.destination
    });
    return searchHelpers.sortHotels(filtered, sortBy);
  }, [hotels, filters, searchParams, sortBy, loading]);

  const calculateNights = () => {
    if (searchParams.dateDebut && searchParams.dateFin) {
      const start = new Date(searchParams.dateDebut);
      const end = new Date(searchParams.dateFin);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    }
    return 0;
  };
  
  const nuits = calculateNights();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            {searchParams.destination ? `Hôtels à ${searchParams.destination}` : 'Recherche d\'hôtels'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Trouvez l'hébergement parfait pour vos clients
          </p>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Search Bar */}
        <SearchBar 
          searchParams={searchParams}
          setSearchParams={setSearchParams}
          onSearch={handleSearch}
          isLoading={loading} // ✅ Passer isLoading au lieu de rien
        />
        
        {/* États de chargement et d'erreur */}
        {loading && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-blue-800">Recherche en cours...</p>
          </div>
        )}
        
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
            <button 
              onClick={() => handleSearch()}
              className="text-red-600 hover:text-red-700 text-sm font-medium mt-2"
            >
              Réessayer
            </button>
          </div>
        )}
        
        {/* Résumé de recherche */}
        {!loading && !error && searchParams.destination && hotels.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex flex-wrap items-center gap-4">
            <div className="flex-1">
              <p className="text-sm text-blue-900">
                <strong className="text-base">{hotels.length} hôtel{hotels.length > 1 ? 's' : ''} trouvé{hotels.length > 1 ? 's' : ''} à {searchParams.destination}</strong>
                {searchParams.dateDebut && ` • ${new Date(searchParams.dateDebut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} - ${new Date(searchParams.dateFin).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} (${nuits} nuit${nuits > 1 ? 's' : ''})`}
                {` • ${searchParams.nombreAdultes} adulte${searchParams.nombreAdultes > 1 ? 's' : ''}`}
                {searchParams.nombreEnfants > 0 && `, ${searchParams.nombreEnfants} enfant${searchParams.nombreEnfants > 1 ? 's' : ''}`}
              </p>
            </div>
            <button
              onClick={() => {
                // ✅ UTILISER clearAllData au lieu de tout supprimer manuellement
                clearAllData();
                setHotels([]);
              }}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Nouvelle recherche
            </button>
          </div>
        )}
        
        {/* Si des hôtels sont trouvés, montrer les filtres */}
        {hotels.length > 0 && (
          <>
            <SearchFilters
              filters={filters}
              updateFilter={updateFilter}
              toggleArrayFilter={toggleArrayFilter}
              resetFilters={resetFilters}
            />
            
            {/* Options de tri */}
            <div className="flex items-center justify-between mb-6">
              <SortOptions
                sortBy={sortBy}
                setSortBy={setSortBy}
                resultCount={filteredAndSortedHotels.length}
              />
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'list'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <List className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'map'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Map className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        )}
        
        {/* Résultats */}
        {viewMode === 'list' ? (
          <HotelsList 
            hotels={filteredAndSortedHotels} 
            loading={loading}
            searchParams={searchParams} 
          />
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <Map className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Vue carte
            </h3>
            <p className="text-gray-600">
              La vue carte sera implémentée prochainement
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default RechercheHotels;
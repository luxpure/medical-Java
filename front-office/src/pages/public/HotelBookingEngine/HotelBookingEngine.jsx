import { memo } from 'react';
import { useParams } from 'react-router-dom';
import { Loader,Bed,Sparkles } from 'lucide-react';
import { useHotelBooking } from './hooks/useHotelBooking';
import Layout from '../components/Layout/Layout';
import HotelPresentation from './components/HotelPresentation/HotelPresentation';
import SearchBarBookingEngine from './components/SearchBarBookingEngine/SearchBarBookingEngine';
import ResultBookingEngine from './components/ResultBookingEngine/ResultBookingEngine';

// Composant de loading élégant
const SearchLoadingOverlay = () => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
    <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-8 max-w-md mx-4 shadow-2xl">
      <div className="text-center">
        {/* Animation de pulse élégante */}
        <div className="relative inline-block mb-6">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto animate-pulse">
            <Bed className="h-10 w-10 text-white" />
          </div>
          <div className="absolute -top-2 -right-2">
            <Sparkles className="h-6 w-6 text-yellow-400 animate-spin" />
          </div>
        </div>
        
        {/* Texte animé */}
        <h3 className="text-2xl font-bold text-white mb-4">
          Recherche en cours
        </h3>
        
        {/* Barre de progression animée */}
        <div className="w-full bg-white/20 rounded-full h-2 mb-6 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-teal-500 h-2 rounded-full animate-progress"></div>
        </div>
        
        {/* Messages alternatifs */}
        <div className="text-white/80 space-y-2">
          <p className="flex items-center justify-center space-x-2">
            <Loader className="h-5 w-5 animate-spin" />
            <span>Scan des chambres disponibles...</span>
          </p>
          <p className="text-sm text-white/60">
            Vérification des meilleures offres
          </p>
        </div>
      </div>
    </div>
  </div>
);

const HotelBookingEngine = () => {
  const { slug } = useParams();
  const {
    searchParams,
    hotelData,
    chambresDisponibles,
    showResults,
    loading,
    error,
    initialLoading,
    handleInputChange,
    handleSearch,
    getTotalPersons,
    calculateNights,
    setError
  } = useHotelBooking(slug);
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
  };

  // Loading initial
  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Chargement des informations de l'hôtel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50">
    <Layout hotelData={hotelData}>    
      <SearchBarBookingEngine
        searchParams={searchParams}
        hotelData={hotelData}
        loading={loading}
        error={error}
        handleInputChange={handleInputChange}
        handleSearch={handleSearch}
        setError={setError}
      />
      {loading && <SearchLoadingOverlay />}
      {showResults ? (
        <ResultBookingEngine
          chambresDisponibles={chambresDisponibles}
          searchParams={searchParams}
          hotelData={hotelData}
          showResults={showResults}
          loading={loading}
          getTotalPersons={getTotalPersons}
          calculateNights={calculateNights}
          formatDate={formatDate}
        />
      ) : (
        <HotelPresentation hotelData={hotelData} />
      )}
      </Layout>  
    </div>
  );
};

export default memo(HotelBookingEngine);
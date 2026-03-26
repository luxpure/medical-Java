import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { useHotelDetails } from './hooks/useHotelDetails';
import { useRoomSelection } from './hooks/useRoomSelection';
import { hotelHelpers } from '../../../utils/helpers/hotelHelpers';
import { useNavigate, useLocation } from 'react-router-dom'; // Ajoutez ces imports

// Import des composants
import ImageGallery from './components/ImageGallery';
import HotelInfo from './components/HotelInfo';
import AmenitiesSection from './components/AmenitiesSection';
import RoomsList from './components/RoomsList';
import PoliciesSection from './components/PoliciesSection';
import LocationMap from './components/LocationMap';
import BookingPanel from './components/BookingPanel';

const DetailsHotel = () => {
  const navigate = useNavigate(); // Ajoutez ce hook
  const location = useLocation();
  const searchParams = location.state?.searchParams || {};
  const { hotel, loading, error } = useHotelDetails();
  const { selectedRoom, setSelectedRoom, reservationDetails, setReservationDetails } = useRoomSelection(searchParams);  

  const handleBackToResults = () => {
    // Si on a des params de recherche, les passer à la page de résultats
    if (Object.keys(searchParams).length > 0) {
      navigate('/agence/hotel-search', { 
        replace: true, // Remplacer l'historique
        state: null // Pas de state
      });
    } else {
      // Sinon, retour simple
      navigate('/agence/hotel-search');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-xl">{error}</p>
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Aucun hôtel trouvé</p>
        </div>
      </div>
    );
  }

  const nombreNuits = hotelHelpers.calculateNights(
    reservationDetails.check_in,
    reservationDetails.check_out
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <button 
            onClick={handleBackToResults} // Utilisez la nouvelle fonction
            className="flex items-center text-gray-600 hover:text-gray-900 font-medium mb-2"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Retour aux résultats
          </button>
          {Object.keys(searchParams).length > 0 && (
            <p className="text-sm text-gray-500">
              Votre recherche : {searchParams.destination} • 
              {searchParams.check_in} → {searchParams.check_out} • 
              {searchParams.adults} adultes • 
              {searchParams.children} enfants
            </p>
          )}
        </div>
      </header>
      
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Image Gallery */}
        <ImageGallery images={hotel.images} hotelNom={hotel.nom} />
        
        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hotel Info */}
            <HotelInfo hotel={hotel} />
            
            {/* Amenities */}
            <AmenitiesSection 
              equipements={hotel.equipements} 
              services={hotel.services} 
            />
            
            {/* Rooms */}
            <RoomsList
              chambres={hotel.chambres}
              selectedRoom={selectedRoom}
              onSelectRoom={setSelectedRoom}
              nombreNuits={nombreNuits}
            />
                        
            {/* Policies */}
            <PoliciesSection politiques={hotel.politiques} />
            
            {/* Location */}
            <LocationMap
              coordonnees={hotel.coordonnees}
              nom={hotel.nom}
              adresse={hotel.adresse}
            />
          </div>
          
          {/* Right Column - Booking Panel */}
          <div className="lg:col-span-1">
          <BookingPanel
              hotel={hotel}
              selectedRoom={selectedRoom}
              searchParams={searchParams} // ← AJOUTEZ CETTE LIGNE
              reservationDetails={reservationDetails}
              setReservationDetails={setReservationDetails}
              // Dans DetailsHotel.jsx
              onBook={(bookingData) => {
              // ✅ bookingData contient déjà toutes les données minimales
              navigate('reservation', { 
                state: { 
                  bookingData: bookingData // ✅ Envoyer directement
                } 
               });
              }}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default DetailsHotel;
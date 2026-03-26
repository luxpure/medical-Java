import { useState } from 'react';
import { MapPin } from 'lucide-react';
import SearchHeader from './components/SearchHeader';
import ViewModeSwitch from './components/ViewModeSwitch';
import ChambreCard from './components/ChambreCard';
import ChambreListItem from './components/ChambreListItem';
import ChambreDetailsModal from './components/ChambreDetailsModal';

const ResultBookingEngine = ({
  chambresDisponibles,
  searchParams,
  hotelData,
  showResults,
  loading,
  getTotalPersons,
  calculateNights,
  formatDate
}) => {
  const [selectedChambre, setSelectedChambre] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  if (!showResults || loading) return null;

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* En-tête de recherche */}
        <SearchHeader
          chambresCount={chambresDisponibles.length}
          searchParams={searchParams}
          formatDate={formatDate}
          calculateNights={calculateNights}
          getTotalPersons={getTotalPersons}
        />

        {/* Sélecteur de vue */}
        <ViewModeSwitch viewMode={viewMode} setViewMode={setViewMode} />

        {/* Liste des chambres */}
        {chambresDisponibles.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
            <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              Aucune chambre disponible
            </h3>
            <p className="text-gray-600">
              Essayez de modifier vos dates ou le nombre de personnes
            </p>
          </div>
        ) : (
          <div className={`
            ${viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
              : 'space-y-4'
            }`}
          >
            {chambresDisponibles.map((chambre) => (
              viewMode === 'grid' ? (
                <ChambreCard 
                  key={chambre.chambre_id} 
                  chambre={chambre}
                  hotelData={hotelData}
                  searchParams={searchParams}
                  onDetailsClick={() => setSelectedChambre(chambre)}
                />
              ) : (
                <ChambreListItem 
                  key={chambre.chambre_id} 
                  chambre={chambre}
                  hotelData={hotelData}
                  searchParams={searchParams}
                  onDetailsClick={() => setSelectedChambre(chambre)}
                />
              )
            ))}
          </div>
        )}
      </div>

      {/* Modal Détails */}
      {selectedChambre && (
        <ChambreDetailsModal 
          chambre={selectedChambre}
          hotelData={hotelData}
          searchParams={searchParams}
          onClose={() => setSelectedChambre(null)}
        />
      )}
    </>
  );
};

export default ResultBookingEngine;
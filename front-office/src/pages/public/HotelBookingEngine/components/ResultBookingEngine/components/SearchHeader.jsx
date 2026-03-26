import { MapPin } from 'lucide-react';

const SearchHeader = ({ 
  chambresCount, 
  searchParams, 
  formatDate, 
  calculateNights, 
  getTotalPersons 
}) => {
  return (
    <div className="mb-2 bg-gradient-to-r from-blue-600 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h3 className="text-3xl font-bold mb-2">
            {chambresCount} {chambresCount > 1 ? 'Chambres Disponibles' : 'Chambre Disponible'}
          </h3>
          <p className="text-blue-100 flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {chambresCount > 1 ? 'Trouvées' : 'Trouvée'} pour votre séjour
          </p>
        </div>
        <div className="text-right bg-white/10  rounded-xl px-6 py-4">
          <p className="text-sm text-blue-100 mb-1">Votre séjour</p>
          <p className="text-lg font-semibold">
            {formatDate(searchParams.check_in)} → {formatDate(searchParams.check_out)}
          </p>
          <p className="text-sm text-blue-100 mt-2">
            {calculateNights()} {calculateNights() > 1 ? 'nuits' : 'nuit'} • {getTotalPersons()} {getTotalPersons() > 1 ? 'personnes' : 'personne'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SearchHeader;
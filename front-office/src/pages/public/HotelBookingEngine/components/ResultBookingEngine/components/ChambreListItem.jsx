import { Users, Home, Info, Star, Bed } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom'; 
import { getAmenityIcon } from '../../../../../../utils/amenityIcons';

const ChambreListItem = ({ chambre, searchParams,hotelData,onDetailsClick }) => {
  const images = chambre.images || [];
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_STORAGE_URL;
  const hasPromotion = chambre.promotion && chambre.has_promotion;
  const displayPrice = Math.round(chambre.prix_final || chambre.total_price);

  const handleReservation = (e) => {
    e.stopPropagation();

    // Créer les paramètres URL pour la réservation
    const reservationParams = new URLSearchParams();
    
    // Ajouter les paramètres de recherche
    reservationParams.set('check_in', searchParams.check_in);
    reservationParams.set('check_out', searchParams.check_out);
    reservationParams.set('adults', searchParams.adults);
    reservationParams.set('children', searchParams.children);
    
    // Ajouter l'ID de la chambre
    reservationParams.set('room_id', chambre.chambre_id || chambre.id);
    
    // Ajouter les informations de l'hôtel si disponibles
    if (hotelData) {
      reservationParams.set('hotel_slug', hotelData.slug);
      //reservationParams.set('hotel_id', hotelData.idHotel);
      reservationParams.set('destination', hotelData.ville);
    } else {
      // Fallback si hotel n'est pas disponible
      reservationParams.set('destination', searchParams.destination || 'Hôtel');
    }
    
    // Naviguer vers la page de réservation
    navigate(`/reservation?${reservationParams.toString()}`);
  };
  return (
    <div className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300">
      <div className="flex flex-col overflow-hidden md:flex-row">
        {/* Image */}
        <div className="md:w-1/3  h-64 md:h-auto bg-gray-200">
          {images.length > 0 ? (
            <img
              src={`${baseUrl}/${images[0]?.image_path}`}
              alt={chambre.type_chambre}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
              <Bed className="h-16 w-16 text-gray-400" />
            </div>
          )}
          
          {hasPromotion && (
            <div className="absolute top-4 left-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
              -{Math.round(chambre.promotion.discount_rate * 100)}%
            </div>
          )}
        </div>

        {/* Contenu */}
        <div className="md:w-2/3 p-6 flex flex-col">
          <div className="flex flex-col md:flex-row md:items-start justify-between mb-4">
            <div className="flex-1">
              <h4 className="text-xl font-bold text-gray-900 mb-2">
                {chambre.type_chambre.nom}
              </h4>
              <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                <div className="flex items-center gap-1.5">
                  <Users className="h-4 w-4" />
                  <span>{chambre.capacite} personnes</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Home className="h-4 w-4" />
                  <span>N°{chambre.numero_chambre}</span>
                </div>
                <div className="flex items-center gap-1 text-yellow-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-gray-600 text-sm line-clamp-2">
                {chambre.description || 'Chambre confortable et bien équipée pour votre séjour'}
              </p>
            </div>

            {/* Prix */}
            <div className="mt-4 md:mt-0 md:ml-6 text-right">
              {hasPromotion && (
                <p className="text-sm text-green-600 font-semibold mb-1">
                  {chambre.promotion.name}
                </p>
              )}
              <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
                {displayPrice} MAD
              </p>
              <p className="text-sm text-gray-500">Total du séjour</p>
            </div>
          </div>

          {/* Équipements */}
          {chambre.equipements && chambre.equipements.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {chambre.equipements.slice(0, 4).map((equipement) => (
                <div
                  key={equipement.id}
                  className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium"
                >
                  {getAmenityIcon(equipement.nom)}
                  <span>{equipement.nom}</span>
                </div>
              ))}
              {chambre.equipements.length > 4 && (
                <div className="flex items-center gap-1.5 bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-medium">
                  +{chambre.equipements.length - 4}
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 mt-auto pt-4 border-t border-gray-100">
            <button 
              onClick={onDetailsClick}
              className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-blue-600 text-blue-600 px-4 py-3 rounded-xl font-semibold text-sm hover:bg-blue-50 transition-all duration-200"
            >
              <Info className="h-4 w-4" />
              Voir les détails
            </button>
            <button onClick={handleReservation} className="flex-1 bg-gradient-to-r from-blue-600 to-teal-600 text-white px-4 py-3 rounded-xl font-semibold text-sm hover:from-blue-700 hover:to-teal-700 transition-all duration-200 shadow-md hover:shadow-lg">
              Réserver maintenant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChambreListItem;
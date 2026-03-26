import { useState } from 'react';
import { Users, Home, Info, Star, ChevronLeft, ChevronRight, Bed } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom'; // Ajouter ces imports
import { getAmenityIcon } from '../../../../../../utils/amenityIcons';

const ChambreCard = ({ chambre,searchParams, onDetailsClick, hotelData }) => { // Ajouter hotel en prop
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const navigate = useNavigate();
  const location = useLocation(); // Pour récupérer les paramètres actuels
  const images = chambre.images || [];
  const baseUrl = import.meta.env.VITE_STORAGE_URL;

  // Fonction pour gérer la réservation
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
  
  const nextImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const hasPromotion = chambre.promotion && chambre.has_promotion;


  return (
    <div className="group bg-white rounded-2xl  shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 flex flex-col h-full">
      {/* Carrousel d'images */}
      <div className="relative h-64  bg-gray-200">
        {images.length > 0 ? (
          <>
            <img
              src={`${baseUrl}/${images[currentImageIndex]?.image_path}`}
              alt={`${chambre.type_chambre} - Image ${currentImageIndex + 1}`}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              loading="lazy"
            />
            
            {/* Badge promotion */}
            {hasPromotion && (
              <div className="absolute top-4 left-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg flex items-center gap-2">
                <Star className="h-4 w-4 fill-current" />
                -{Math.round(chambre.promotion.discount_rate * 100)}%
              </div>
            )}

            {/* Contrôles carrousel */}
            {images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
                  aria-label="Image précédente"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
                  aria-label="Image suivante"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>

                {/* Indicateurs */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_, index) => (
                    <div
                      key={index}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        index === currentImageIndex 
                          ? 'w-8 bg-white' 
                          : 'w-1.5 bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <Bed className="h-16 w-16 text-gray-400" />
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="p-6 flex flex-col flex-grow ">
        {/* En-tête */}
        <div className="mb-4">
          <div className="flex items-start justify-between mb-2">
            <h4 className="text-xl font-bold text-gray-900 flex-1">
              {chambre.type_chambre.nom}
            </h4>
            <div className="flex items-center gap-1 text-yellow-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              <span>{chambre.capacite} pers.</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Home className="h-4 w-4" />
              <span>N°{chambre.numero_chambre}</span>
            </div>
          </div>
        </div>

        {/* Description courte */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {chambre.description || 'Chambre confortable et bien équipée pour votre séjour'}
        </p>

        {/* Équipements */}
        {chambre.equipements && chambre.equipements.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {chambre.equipements.slice(0, 3).map((equipement) => (
              <div
                key={equipement.id}
                className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full text-xs font-medium"
              >
                {getAmenityIcon(equipement.nom)}
                <span>{equipement.nom}</span>
              </div>
            ))}
            {chambre.equipements.length > 3 && (
              <div className="flex items-center gap-1.5 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full text-xs font-medium">
                +{chambre.equipements.length - 3}
              </div>
            )}
          </div>
        )}

        {/* Prix et actions */}
        <div className="mt-auto pt-4 border-t border-gray-100">
          {hasPromotion && (
            <div className="mb-3 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
              <p className="text-xs text-green-700 font-semibold">
                🎉 {chambre.promotion.name}
              </p>
            </div>
          )}

          <div className="flex items-end justify-between mb-4">
            <div>
              <p className="text-xs text-gray-500">Prix par nuit</p>
              <p className="text-sm font-semibold text-gray-700">
                {chambre.prix_nuitee} MAD
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Prix total</p>
              <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
                {chambre.prix_total_ttc} MAD
              </p>
              <span className='text-sm  text-gray-400'>Toutes taxes comprises</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={onDetailsClick}
              className="flex items-center justify-center gap-2 bg-white border-2 border-blue-600 text-blue-600 px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-blue-50 transition-all duration-200"
            >
              <Info className="h-4 w-4" />
              Détails
            </button>
            <button 
            onClick={handleReservation} // Modifier ici
            className="bg-gradient-to-r from-blue-600 to-teal-600 text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:from-blue-700 hover:to-teal-700 transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Réserver
          </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChambreCard;
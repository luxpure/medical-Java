import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'; 
import { X, ChevronLeft, ChevronRight, Users, Bed } from 'lucide-react';
import { getAmenityIcon } from '../../../../../../utils/amenityIcons';

const ChambreDetailsModal = ({ chambre,searchParams,hotelData,onClose }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const navigate = useNavigate();
  const images = chambre.images || [];
  const baseUrl = import.meta.env.VITE_STORAGE_URL;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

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

  const hasPromotion = chambre.promotion && chambre.has_promotion;
  const displayPrice = Math.round(chambre.prix_final || chambre.total_price);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 px-8 py-6 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">{chambre.type_chambre.nom}</h2>
            <p className="text-gray-600 mt-1">Chambre N°{chambre.numero_chambre}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
            aria-label="Fermer"
          >
            <X className="h-6 w-6 text-gray-600" />
          </button>
        </div>

        {/* Gallery */}
        <div className="relative h-96 bg-gray-900">
          {images.length > 0 ? (
            <>
              <img
                src={`${baseUrl}/${images[currentImageIndex]?.image_path}`}
                alt={`${chambre.type_chambre.nom} - Image ${currentImageIndex + 1}`}
                className="w-full h-full object-contain"
              />

              {images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-gray-900 p-3 rounded-full shadow-lg transition-all duration-200"
                    aria-label="Image précédente"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-gray-900 p-3 rounded-full shadow-lg transition-all duration-200"
                    aria-label="Image suivante"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm">
                    {currentImageIndex + 1} / {images.length}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center h-full">
              <Bed className="h-24 w-24 text-gray-600" />
            </div>
          )}
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="px-8 py-4 flex gap-3 overflow-x-auto">
            {images.map((img, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                  index === currentImageIndex 
                    ? 'border-blue-600 ring-2 ring-blue-200' 
                    : 'border-gray-200 hover:border-gray-400'
                }`}
              >
                <img
                  src={`${baseUrl}/${img.image_path}`}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Content */}
        <div className="px-8 py-6 space-y-6">
          {/* Description */}
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Description</h3>
            <p className="text-gray-600 leading-relaxed">
              {chambre.description || 'Chambre confortable et bien équipée pour votre séjour.'}
            </p>
          </div>

          {/* Capacité */}
          <div className="flex items-center gap-8 bg-blue-50 rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <Users className="h-6 w-6 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Capacité</p>
                <p className="text-lg font-bold text-gray-900">{chambre.capacite} personnes</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Bed className="h-6 w-6 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Nuits</p>
                <p className="text-lg font-bold text-gray-900">{chambre.nights} nuits</p>
              </div>
            </div>
          </div>

          {/* Équipements */}
          {chambre.equipements && chambre.equipements.length > 0 && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Équipements</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {chambre.equipements.map((equipement) => (
                  <div
                    key={equipement.id}
                    className="flex items-center gap-3 bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors duration-200"
                  >
                    {getAmenityIcon(equipement.nom)}
                    <span className="text-sm font-medium text-gray-700">{equipement.nom}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Détails Prix */}
          <div className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Détails du prix</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-gray-700">
                <span>{chambre.prix_nuitee} MAD × {chambre.nights} nuits</span>
                <span className="font-semibold">{chambre.prix_base_ht} MAD</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Taxes ({chambre.taxes.tva.taux})</span>
                <span className="font-semibold">{chambre.taxes.tva.montant} MAD</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Taxe de séjour</span>
                <span className="font-semibold">{chambre.taxes.sejour.montant} MAD</span>
              </div>
              {hasPromotion && (
                <div className="flex justify-between text-green-600">
                  <span className="font-semibold">🎉 Promotion ({Math.round(chambre.promotion.discount_rate * 100)}%)</span>
                  <span className="font-semibold">-{chambre.economie} MAD</span>
                </div>
              )}
              <div className="pt-3 border-t-2 border-gray-300 flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
                  {chambre.prix_total_ttc} MAD
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-700 px-6 py-4 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-200"
            >
              Fermer
            </button>
            <button onClick={handleReservation} className="flex-1 bg-gradient-to-r from-blue-600 to-teal-600 text-white px-6 py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-teal-700 transition-all duration-200 shadow-lg hover:shadow-xl">
              Réserver cette chambre
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChambreDetailsModal;
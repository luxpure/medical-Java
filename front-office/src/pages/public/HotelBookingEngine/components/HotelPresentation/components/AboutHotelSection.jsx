import { memo, useState } from 'react';
import { Star, MapPin,Clock, Bed,Building,X,PawPrint} from 'lucide-react';
import GalleryImageSection from './GalleryImageSection';

const Characteristic = ({ icon, label, value, bg }) => (
  value ? (
    <div className="flex items-center gap-2">
      <div className={`${bg} p-1 rounded-lg`}>{icon}</div>
      <div>
        <p className="text-sm font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500 uppercase tracking-wider">{label}</p>
      </div>
    </div>
  ) : null
);
const AboutHotelSection = memo(({ hotelData }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showCarousel, setShowCarousel] = useState(false);
  const [initialImageIndex, setInitialImageIndex] = useState(0);

  const images = hotelData?.images || [];
  const description = hotelData?.hotel?.description || '';
  const shouldTruncate = description.length > 300;

  const openGallery = (index) => {
    setInitialImageIndex(index);
    setShowCarousel(true);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          
          {/* GAUCHE : TEXTE ET INFOS */}
          <div className="lg:w-3/5 p-6 lg:p-10 border-b lg:border-b-0 lg:border-r border-gray-100">
            <div className="flex items-start gap-4 mb-6">
              <div className="bg-gradient-to-br from-blue-500 to-teal-500 p-3 rounded-2xl flex-shrink-0">
                <Building className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                  À Propos de {hotelData?.hotel?.nom}
                </h2>
                <div className="flex items-center gap-4 flex-wrap">
                  {hotelData?.hotel?.etoiles && (
                    <div className="flex items-center gap-1">
                      {Array.from({ length: hotelData.hotel.etoiles }, (_, i) => (
                        <Star key={i} className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                      ))}
                    </div>
                  )}
                  {hotelData?.hotel?.categorie && (
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                      {hotelData.hotel.categorie.charAt(0).toUpperCase() + hotelData.hotel.categorie.slice(1)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="prose max-w-none">
              <p className="text-gray-700 leading-relaxed">
                {shouldTruncate && !isExpanded ? `${description.substring(0, 300)}...` : description}
              </p>
              {shouldTruncate && (
                <button onClick={() => setIsExpanded(!isExpanded)} className="mt-2 text-blue-600 font-semibold hover:underline">
                  {isExpanded ? 'Voir moins' : 'Lire la suite'}
                </button>
              )}
            </div>

            {/* Caractéristiques */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-gray-100">
                {/* 1. Nombre de Chambres */}
                <Characteristic 
                    icon={<Bed className="text-blue-600"/>} 
                    label="Capacité" 
                    value={`${hotelData?.hotel?.caracteristiques?.nombre_chambres_total} Chambres`} 
                    bg="bg-blue-50" 
                />

                {/* 2. Horaires (Check-in) */}
                <Characteristic 
                    icon={<Clock className="text-orange-600"/>} 
                    label="Check-in / Out" 
                    value={`${hotelData?.hotel?.politiques?.check_in_time} — ${hotelData?.hotel?.politiques?.check_out_time}`} 
                    bg="bg-orange-50" 
                />

                {/* 3. Animaux */}
                <Characteristic 
                    icon={<PawPrint className={hotelData?.hotel?.caracteristiques?.animaux_acceptes ? "text-green-600" : "text-red-600"}/>} 
                    label="Animaux" 
                    value={hotelData?.hotel?.caracteristiques?.animaux_acceptes ? "Acceptés" : "Refusés"} 
                    bg={hotelData?.hotel?.caracteristiques?.animaux_acceptes ? "bg-green-50" : "bg-red-50"} 
                />

                {/* 4. Ville */}
                <Characteristic 
                    icon={<MapPin className="text-red-600"/>} 
                    label="Localisation" 
                    value={hotelData?.hotel?.localisation?.ville} 
                    bg="bg-red-50" 
                />

                </div>
          </div>

          {/* DROITE : GALERIE COMPACTE (3 images + reste) */}
          <div className="lg:w-2/5 p-6 bg-gray-50/50">
            <div className="grid grid-cols-2 grid-rows-2 gap-3 h-[300px] lg:h-full min-h-[400px]">
              {images.slice(0, 2 ).map((img, idx) => (
                <div 
                  key={idx} 
                  onClick={() => openGallery(idx)}
                  className={` cursor-pointer overflow-hidden rounded-2xl shadow-sm hover:opacity-90 transition-all ${idx === 0 ? 'row-span-2 col-span-2' : ''}`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
              
              {/* La 2 ème case avec le "+" */}
              {images.length > 2  && (
                <div 
                  onClick={() => openGallery(2 )}
                  className="relative cursor-pointer overflow-hidden rounded-2xl shadow-sm group"
                >
                  <img src={images[2 ].url} alt="" className="w-full h-full object-cover blur-[1px]" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/50 transition-colors">
                    <span className="text-white text-2xl font-bold">+{images.length - 3}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL CAROUSEL (HeroSection adaptée) */}
      {showCarousel && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4">
          <button 
            onClick={() => setShowCarousel(false)}
            className="absolute top-6 right-6 text-white hover:text-gray-300 z-[110]"
          >
            <X className="h-10 w-10" />
          </button>
          <GalleryImageSection 
            images={images} 
            hotelDataName={hotelData?.hotel?.nom} 
            startIndex={initialImageIndex} 
          />
        </div>
      )}
    </section>
  );
});

export default AboutHotelSection;
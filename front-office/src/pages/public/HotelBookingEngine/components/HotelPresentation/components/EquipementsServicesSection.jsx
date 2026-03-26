import { memo, useMemo, useCallback } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import { 
  Wifi, Coffee, Dumbbell, Car, Bath, Tv, Wind, UtensilsCrossed, 
  CheckCircle2, Sparkles, WashingMachine, ConciergeBell, 
  DoorOpen, MapPin, Phone, Mail
} from 'lucide-react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

const EquipementsServicesSection = memo(({ equipements, services, hotelContact }) => {
  
  // ✅ AMÉLIORATION : Map d'icônes plus complète
  const iconMap = {
    'wifi': Wifi,
    'internet': Wifi,
    'parking': Car,
    'stationnement': Car,
    'restaurant': UtensilsCrossed,
    'restauration': UtensilsCrossed,
    'bar': Coffee,
    'café': Coffee,
    'piscine': Bath,
    'spa': Sparkles,
    'massage': Sparkles,
    'blanchisserie': WashingMachine,
    'pressing': WashingMachine,
    'sport': Dumbbell,
    'fitness': Dumbbell,
    'gym': Dumbbell,
    'salle de sport': Dumbbell,
    'climatisation': Wind,
    'clim': Wind,
    'télévision': Tv,
    'tv': Tv,
    'chambre': DoorOpen,
    'concierge': ConciergeBell,
    'réception': ConciergeBell,
  };

  // ✅ AMÉLIORATION : Fonction getIcon avec fallback plus robuste
  const getIcon = useCallback((nom) => {
    if (!nom) return CheckCircle2;
    
    const normalizedNom = nom.toLowerCase().trim();
    
    for (const [key, Icon] of Object.entries(iconMap)) {
      if (normalizedNom.includes(key)) return Icon;
    }
    
    return CheckCircle2;
  }, []);

  // ✅ CORRECTION : Fusionner les équipements et services avec vérification de sécurité
  const allItems = useMemo(() => {
    const items = [];
    
    // Ajouter les équipements avec vérification
    if (Array.isArray(equipements)) {
      equipements.forEach(eq => {
        if (eq && eq.nom) {
          items.push({ 
            ...eq, 
            type: 'equipement',
            id: eq.id || `eq-${items.length}` 
          });
        }
      });
    }
    
    // Ajouter les services avec vérification
    if (Array.isArray(services)) {
      services.forEach(cat => {
        if (cat && Array.isArray(cat.services)) {
          cat.services.forEach(serv => {
            if (serv && serv.nom) {
              items.push({ 
                ...serv, 
                type: 'service', 
                categorie: cat.categorie || 'Service',
                id: serv.id || `serv-${items.length}`
              });
            }
          });
        }
      });
    }
    
    return items;
  }, [equipements, services]);

  // ✅ AMÉLIORATION : Fonction pour formater le prix
  const formatPrice = useCallback((price, devise = 'MAD') => {
    if (!price || price === 0) return 'Gratuit';
    return `${price} ${devise}`;
  }, []);

  // ✅ AMÉLIORATION : Handler pour le bouton contact
  const handleContactClick = useCallback(() => {
    const contactSection = document.getElementById('contact-section');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (hotelContact?.telephone) {
      window.location.href = `tel:${hotelContact.telephone}`;
    } else if (hotelContact?.email) {
      window.location.href = `mailto:${hotelContact.email}`;
    }
  }, [hotelContact]);

  // ✅ Si aucun item, ne rien afficher
  if (allItems.length === 0) return null;

  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-white overflow-hidden">
      {/* Header */}
      <div className="text-center mb-10">
        <h2 
          className="text-3xl lg:text-5xl font-extrabold text-gray-900 mb-4" 
          style={{ fontFamily: 'Playfair Display, serif' }}
        >
          Équipements & Services
        </h2>
        <p className="text-xl text-blue-600 font-medium italic">
          "Profitez de nos équipements et services exceptionnels"
        </p>
        <div className="w-24 h-1.5 bg-blue-500 mx-auto mt-6 rounded-full"></div>
      </div>

      {/* ✅ AMÉLIORATION : Wrapper pour éviter les problèmes de scroll */}
      <div className="relative">
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={25}
          slidesPerView={1.5}
          centeredSlides={true}
          loop={allItems.length > 3} // ✅ Loop uniquement si assez d'items
          autoplay={{ 
            delay: 3500, 
            disableOnInteraction: false,
            pauseOnMouseEnter: true // ✅ Pause au survol
          }}
          pagination={{ 
            clickable: true,
            dynamicBullets: true // ✅ Pagination dynamique
          }}
          navigation={false} // ✅ Désactiver la navigation par défaut
          breakpoints={{
            640: { slidesPerView: 2, centeredSlides: false },
            768: { slidesPerView: 3, centeredSlides: false },
            1024: { slidesPerView: 4 },
            1280: { slidesPerView: 5 },
          }}
          className="equipments-swiper"
        >
          {allItems.map((item, idx) => {
            const Icon = getIcon(item.nom);
            const isPremium = item.type === 'service';

            return (
              <SwiperSlide key={`${item.type}-${item.id}`}>
                <div 
                  className={`
                    flex flex-col items-center justify-between
                    h-[250px] p-6 rounded-3xl transition-all duration-500
                    ${isPremium 
                      ? 'bg-gradient-to-br from-blue-600 to-purple-700 text-white shadow-xl hover:shadow-2xl hover:scale-105' // ✅ teal → blue/purple
                      : 'bg-white text-gray-800 border-2 border-gray-100 shadow-md hover:shadow-xl hover:border-blue-200' // ✅ teal-200 → blue-200
                    }
                  `}
                  role="article"
                  aria-label={`${item.nom} - ${isPremium ? 'Service payant' : 'Équipement inclus'}`}
                >
                  {/* Badge de type */}
                  <span 
                    className={`
                      text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full
                      ${isPremium ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-700'}
                    `}
                  >
                    {isPremium ? item.categorie : 'Inclus'}
                  </span>

                  {/* Icône Circulaire */}
                  <div 
                    className={`
                      w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300
                      ${isPremium 
                        ? 'bg-white/10 shadow-inner' 
                        : 'bg-teal-50/50 group-hover:bg-teal-100/50'
                      }
                    `}
                  >
                    <Icon 
                      className={`
                        h-10 w-10 transition-transform duration-300 hover:scale-110
                        ${isPremium ? 'text-white' : 'text-blue-600'}
                      `} 
                    />
                  </div>

                  {/* Texte et Prix */}
                  <div className="text-center">
                    <h3 
                      className={`
                        text-lg font-bold leading-tight mb-1
                        ${isPremium ? 'text-white' : 'text-gray-900'}
                      `} 
                      style={{ fontFamily: 'Playfair Display, serif' }}
                    >
                      {item.nom}
                    </h3>
                    {item.description && (
                      <p className={`text-xs mt-1 ${isPremium ? 'text-white/80' : 'text-gray-600'}`}>
                        {item.description}
                      </p>
                    )}
                    {isPremium && item.prix && (
                      <p className="text-sm font-semibold text-blue-100 mt-2">
                        {formatPrice(item.prix, item.devise)}
                      </p>
                    )}
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>

      {/* ✅ AMÉLIORATION : Bannière de contact plus attractive avec infos */}
      <div className="mt-16 p-6 lg:p-8 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 rounded-3xl flex flex-col lg:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-2xl">
        {/* Effets de fond */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -ml-32 -mb-32"></div>
        
        <div className="relative z-10 text-center lg:text-left">
          <h4 className="text-white text-2xl lg:text-3xl font-bold mb-2 flex items-center justify-center lg:justify-start gap-2">
            <ConciergeBell className="h-6 w-6 text-blue-400" />
            Un besoin particulier ?
          </h4>
          <p className="text-gray-300 text-base lg:text-lg">
            Notre conciergerie est à votre entière disposition 24h/24.
          </p>
          
          {/* ✅ AJOUT : Infos de contact si disponibles */}
          {hotelContact && (
            <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-400">
              {hotelContact.telephone && (
                <a 
                  href={`tel:${hotelContact.telephone}`}
                  className="flex items-center gap-2 hover:text-blue-400 transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  {hotelContact.telephone}
                </a>
              )}
              {hotelContact.email && (
                <a 
                  href={`mailto:${hotelContact.email}`}
                  className="flex items-center gap-2 hover:text-teal-400 transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  {hotelContact.email}
                </a>
              )}
            </div>
          )}
        </div>
        
        <button 
          type="button"
          onClick={handleContactClick}
          className="relative z-10 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 lg:px-10 py-4 rounded-2xl font-bold hover:from-blue-600 hover:to-purple-700 transition-all transform hover:scale-105 shadow-xl hover:shadow-2xl flex items-center gap-2"
          aria-label="Contacter la réception de l'hôtel"
        >
          <ConciergeBell className="h-5 w-5" />
          Contacter la réception
        </button>
      </div>

      {/* ✅ AMÉLIORATION : Styles plus robustes avec module CSS-in-JS */}
      <style jsx>{`
        /* Empêcher le scroll horizontal */
        section {
          overflow-x: hidden;
        }

        /* Styles du Swiper */
        :global(.equipments-swiper) {
          overflow: visible !important;
          padding-top: 20px !important;
          padding-bottom: 80px !important;
        }

        /* Pagination personnalisée */
        :global(.equipments-swiper .swiper-pagination) {
          bottom: 20px !important;
        }

        :global(.equipments-swiper .swiper-pagination-bullet) {
          background: #cbd5e1 !important;
          opacity: 1 !important;
          margin: 0 6px !important;
          width: 10px !important;
          height: 10px !important;
          transition: all 0.3s ease !important;
        }

        :global(.equipments-swiper .swiper-pagination-bullet-active) {
          background: linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%) !important; 
          width: 35px !important;
          border-radius: 10px !important;
          transform: scale(1.1);
        }

        /* Animation au hover des slides */
        :global(.equipments-swiper .swiper-slide) {
          transition: transform 0.3s ease;
        }

        :global(.equipments-swiper .swiper-slide-active) {
          transform: scale(1.02);
        }
      `}</style>
    </section>
  );
});

EquipementsServicesSection.displayName = 'EquipementsServicesSection';

export default EquipementsServicesSection;
import { memo, useMemo, useState } from 'react';
import { Phone, Mail, MapPin, Star, Menu, X, Globe, Clock, Calendar, Award, Shield } from 'lucide-react';

const HeaderBookingEngine = memo(({ hotelData }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Extraction des données de l'hôtel
  const hotel = useMemo(() => hotelData?.hotel || {}, [hotelData]);
  
  const contactInfo = useMemo(() => ({
    telephone: hotel?.contact?.telephone || '+212 5XX-XXXXXX',
    email: hotel?.contact?.email || 'contact@hotel.ma',
    adresse: hotel?.localisation?.adresse,
    ville: hotel?.localisation?.ville,
    pays: hotel?.localisation?.pays,
    stars: hotel?.etoiles,
    categorie: hotel?.categorie
  }), [hotel]);

  const hotelName = hotel?.nom || 'HôtelConnect';

  // Affichage des étoiles
  const displayStars = useMemo(() => {
    if (!contactInfo.stars) return null;
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-3 w-3 sm:h-4 sm:w-4 transition-all duration-300 ${
          i < contactInfo.stars 
            ? 'text-yellow-400 fill-yellow-400 drop-shadow-sm' 
            : 'text-gray-300'
        }`}
      />
    ));
  }, [contactInfo.stars]);


  // Composant pour les cartes de contact
  const ContactCard = ({ icon: Icon, title, content, href, className = '' }) => {
    const CardContent = (
      <div className={`group relative ${className}`}>
        <div className="flex items-center space-x-2 sm:space-x-3 px-3 sm:px-4 sm:py-2.5 transition-all duration-300  group-hover:border-blue-300 group-hover:scale-105 group-hover:-translate-y-0.5">
          <div className="p-1 sm:p-2 bg-gradient-to-br from-blue-500 to-teal-500 rounded-lg sm:rounded-xl shadow-sm flex-shrink-0 group-hover:shadow-md transition-all duration-300">
            <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-[8px] sm:text-xs text-gray-500 font-medium uppercase tracking-wider">
              {title}
            </span>
            <span className="text-[4px] sm:text-base font-medium text-gray-900  group-hover:text-blue-600">
              {content}
            </span>
          </div>
        </div>
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-400 via-purple-400 to-teal-400 rounded-xl sm:rounded-2xl opacity-0 group-hover:opacity-15 blur transition-all duration-300 -z-10"></div>
      </div>
    );

    return href ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className="block">
        {CardContent}
      </a>
    ) : (
      CardContent
    );
  };

  return (
    <header className="sticky top-0 z-50 bg-white/98 backdrop-blur-xl shadow-xl shadow-blue-100/50 border-b-2 border-blue-100/50">
      <div className="w-full px-3 sm:px-4 lg:px-6 xl:px-8">
        {/* Version desktop et tablette */}
        <div className="hidden md:flex items-center justify-between py-3  gap-4 lg:gap-6">
          {/* Logo et informations de l'hôtel */}
          <div className="flex items-center space-x-3 lg:space-x-4 flex-1 min-w-0">
            {/* Logo avec effet glassmorphism */}
            <div className="relative group flex-shrink-0">
              <div className="w-12 h-12 lg:w-14 lg:h-14 bg-gradient-to-br from-blue-600 via-purple-600 to-teal-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/40 transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                <span className="text-white text-lg lg:text-lg font-black tracking-tight">
                  {hotelName.charAt(0)}
                </span>
              </div>
              <div className="absolute -inset-2 bg-gradient-to-r from-blue-600 via-purple-600 to-teal-600 rounded-2xl opacity-0 group-hover:opacity-30 blur-lg transition-all duration-500 -z-10"></div>
              <div className="absolute inset-0 bg-white/20 rounded-2xl backdrop-blur-sm"></div>
            </div>
            
            <div className="flex flex-col min-w-0 flex-1">
              {/* Nom et étoiles */}
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl lg:text-lg xl:text-xl font-black bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent truncate tracking-tight">
                  {hotelName}
                </h1>
                
                {displayStars && (
                  <div className="flex items-center space-x-0.5 bg-gradient-to-r from-yellow-50 to-amber-50 px-2 py-1 rounded-full border border-yellow-200 flex-shrink-0">
                    {displayStars}
                  </div>
                )}
              </div>
              
              {/* Localisation */}
              <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                {contactInfo.adresse && (
                  <div className="flex items-center space-x-1.5 text-xs text-gray-700 bg-gradient-to-r from-gray-50 to-blue-50 px-3 py-1.5 rounded-full border border-gray-200 group hover:border-blue-300 hover:shadow-md transition-all duration-300">
                    <MapPin className="h-3 w-3 flex-shrink-0 text-blue-600 group-hover:scale-110 transition-transform" />
                    <span className="truncate max-w-[250px] lg:max-w-[350px] xl:max-w-none font-medium">
                      {contactInfo.adresse}, {contactInfo.ville}
                    </span>
                  </div>
                )}
                
                {contactInfo.pays && (
                  <span className="text-xs text-gray-600 font-semibold bg-white px-3 py-1.5 rounded-full border border-gray-200 shadow-sm">
                    {contactInfo.pays}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Informations de contact - Desktop */}
          <div className="flex items-center gap-3 lg:gap-4 xl:gap-5 flex-shrink-0">
            <ContactCard 
              icon={Phone}
              title="Téléphone"
              content={contactInfo.telephone}
              href={`tel:${contactInfo.telephone}`}
              className="hidden lg:flex"
            />
            
            <ContactCard 
              icon={Mail}
              title="Email"
              content={contactInfo.email}
              href={`mailto:${contactInfo.email}`}
              className="hidden xl:flex"
            />

            {/* Version compacte pour tablette */}
            <div className="flex lg:hidden items-center gap-2">
              <a 
                href={`tel:${contactInfo.telephone}`}
                className="flex items-center space-x-2 p-2.5 rounded-xl bg-gradient-to-r from-blue-50 to-teal-50 border border-blue-200 hover:shadow-lg hover:scale-105 transition-all duration-300"
              >
                <Phone className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-bold text-gray-900">
                  {contactInfo.telephone}
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Version mobile */}
        <div className="md:hidden">
          <div className="flex items-center justify-between py-3">
            {/* Logo et nom */}
            <div className="flex items-center space-x-3 flex-1 min-w-0">
              <div className="relative group flex-shrink-0">
                <div className="w-11 h-11 bg-gradient-to-br from-blue-600 via-purple-600 to-teal-600 rounded-xl flex items-center justify-center shadow-xl shadow-blue-500/30">
                  <span className="text-white text-base font-black">
                    {hotelName.charAt(0)}
                  </span>
                </div>
                <div className="absolute inset-0 bg-white/10 rounded-xl backdrop-blur-sm"></div>
              </div>
              
              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-black bg-gradient-to-r from-gray-900 to-blue-800 bg-clip-text text-transparent truncate">
                    {hotelName}
                  </h1>
                  {displayStars && (
                    <div className="flex items-center space-x-0.5 flex-shrink-0">
                      {displayStars}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-2 mt-0.5">
                  {contactInfo.ville && (
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-3 w-3 text-blue-600 flex-shrink-0" />
                      <span className="text-xs text-gray-700 font-medium truncate max-w-[120px]">
                        {contactInfo.ville}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bouton menu mobile avec animation */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="ml-3 p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-teal-500 text-white hover:shadow-xl hover:scale-105 transition-all duration-300 flex-shrink-0 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              <div className="relative z-10">
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </div>
            </button>
          </div>

          {/* Menu mobile dépliant avec animation fluide */}
          {isMobileMenuOpen && (
            <div className="pb-4 border-t-2 border-blue-100 mt-2 pt-4 animate-in slide-in-from-top duration-300 space-y-3">
              <ContactCard 
                icon={Phone}
                title="Téléphone"
                content={contactInfo.telephone}
                href={`tel:${contactInfo.telephone}`}
              />
              
              <ContactCard 
                icon={Mail}
                title="Email"
                content={contactInfo.email}
                href={`mailto:${contactInfo.email}`}
              />
              
              {contactInfo.site_web && (
                <ContactCard 
                  icon={Globe}
                  title="Site Web"
                  content="Visiter notre site"
                  href={contactInfo.site_web}
                />
              )}
              
              {contactInfo.adresse && (
                <div className="flex items-start space-x-3 p-3 rounded-xl bg-gradient-to-br from-gray-50 to-blue-50 border border-gray-200">
                  <MapPin className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block">Adresse Complète</span>
                    <span className="text-sm font-bold text-gray-900 break-words">
                      {contactInfo.adresse}
                    </span>
                    <span className="text-xs text-gray-600 font-medium">
                      {contactInfo.ville}, {contactInfo.pays}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Barre de progression animée avec dégradé dynamique */}
      <div className="h-1 bg-gradient-to-r from-blue-100 via-purple-100 to-teal-100 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-teal-600 animate-shimmer" 
             style={{
               backgroundSize: '200% 100%',
               animation: 'shimmer 3s infinite linear'
             }}></div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </header>
  );
});

HeaderBookingEngine.displayName = 'HeaderBookingEngine';

export default HeaderBookingEngine;
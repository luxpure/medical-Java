import { memo, useCallback } from 'react';
import { CheckCircle2, Maximize, ArrowRight, Users, Sparkles } from 'lucide-react';

const TypeChambresSection = memo(({ chambres, chambresStats }) => {
  // ✅ FONCTION DE SCROLL SMOOTH VERS LA SEARCH BAR
  const scrollToSearchBar = useCallback(() => {
    const searchBar = document.getElementById('search-bar');
    if (searchBar) {
      // Scroll smooth avec offset pour le header sticky
      const headerOffset = 80; // Hauteur du header
      const elementPosition = searchBar.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });

      // ✨ EFFET VISUEL : Highlight temporaire de la search bar
      searchBar.classList.add('ring-4', 'ring-blue-500', 'ring-opacity-50');
      setTimeout(() => {
        searchBar.classList.remove('ring-4', 'ring-blue-500', 'ring-opacity-50');
      }, 2000);
    }
  }, []);

  // ✅ FONCTION DE FORMATAGE DE PRIX
  const formatPrice = useCallback((price) => {
    if (!price) return '0.00';
    return typeof price === 'number' ? price.toFixed(2) : parseFloat(price).toFixed(2);
  }, []);

  // ✅ Si aucune chambre, ne rien afficher
  if (!chambres?.length) return null;

  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 overflow-hidden">
      {/* Effets de fond décoratifs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -z-10"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl -z-10"></div>

      {/* ==================== HEADER SECTION ==================== */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="h-8 w-8 text-blue-600" />
            <h2 
              className="text-4xl lg:text-5xl font-extrabold text-gray-900" 
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Nos Suites & Chambres
            </h2>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl leading-relaxed">
            Découvrez un havre de paix alliant confort moderne et élégance traditionnelle pour une expérience inoubliable.
          </p>
          <div className="w-24 h-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mt-4"></div>
        </div>

        {/* STATS RÉSUMÉES */}
        {chambresStats && (
          <div className="flex gap-6 lg:gap-8 bg-gradient-to-br from-blue-50 to-purple-50 border-l-4 border-blue-500 pl-6 pr-6 py-4 rounded-r-2xl">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-500 mb-1 font-semibold">À partir de</p>
              <p className="text-2xl lg:text-3xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {chambresStats.prix_min} <span className="text-sm font-normal text-gray-600">MAD</span>
              </p>
            </div>
            <div className="border-l border-gray-300 pl-6">
              <p className="text-xs uppercase tracking-widest text-gray-500 mb-1 font-semibold">Disponibles</p>
              <p className="text-2xl lg:text-3xl font-black text-gray-900">
                {chambresStats.total_disponible} <span className="text-sm font-normal text-gray-600">Unités</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ==================== GRILLE DES CHAMBRES ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
        {chambres.map((chambreType, index) => {
          const hasAvailability = chambreType.nombre_disponible > 0;
          
          return (
            <article
              key={chambreType.type?.id || index}
              className="group relative bg-white rounded-3xl overflow-hidden border-2 border-gray-100 shadow-lg hover:shadow-2xl hover:border-blue-200 transition-all duration-500"
              aria-label={`Chambre ${chambreType.type?.nom}`}
            >
              {/* ========== IMAGE AVEC OVERLAY ========== */}
              <div className="relative h-[300px] lg:h-[350px] overflow-hidden">
                <img
                  src={chambreType.type?.image || "/api/placeholder/800/600"}
                  alt={chambreType.type?.nom || 'Chambre'}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                  loading="lazy"
                />
                
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
                
                {/* BADGE PRIX ÉLÉGANT */}
                <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur-md px-6 py-3 rounded-2xl shadow-xl border border-white/20">
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Tarif par nuit</p>
                  <p className="text-2xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {formatPrice(chambreType.prix_min)} <span className="text-sm font-semibold text-gray-600">MAD</span>
                  </p>
                </div>

                {/* Badge "Best Value" si applicable */}
                {index === 0 && (
                  <div className="absolute top-6 right-6 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg">
                    ⭐ Meilleur choix
                  </div>
                )}
              </div>

              {/* ========== CONTENU TEXTUEL ========== */}
              <div className="p-6 lg:p-8">
                {/* En-tête avec titre et disponibilité */}
                <div className="flex justify-between items-start mb-6">
                  <div className="flex-1">
                    <h3 
                      className="text-2xl lg:text-3xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-300"
                      style={{ fontFamily: 'Playfair Display, serif' }}
                    >
                      {chambreType.type?.nom}
                    </h3>
                    
                    {/* Infos capacité et superficie */}
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="flex items-center gap-2 text-gray-600 text-sm font-medium">
                        <div className="p-1.5 bg-blue-50 rounded-lg">
                          <Users className="h-4 w-4 text-blue-600" />
                        </div>
                        <span>{chambreType.capacite_max} Personnes</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 text-sm font-medium">
                        <div className="p-1.5 bg-purple-50 rounded-lg">
                          <Maximize className="h-4 w-4 text-purple-600" />
                        </div>
                        <span>{chambreType.superficie_moyenne || '35'} m²</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* BADGE DISPONIBILITÉ */}
                  <div className="ml-4">
                    <span 
                      className={`
                        text-xs font-bold uppercase px-3 py-1.5 rounded-full whitespace-nowrap
                        ${hasAvailability 
                          ? 'bg-green-100 text-green-700 ring-1 ring-green-200' 
                          : 'bg-red-100 text-red-700 ring-1 ring-red-200'
                        }
                      `}
                    >
                      {chambreType.nombre_disponible} {hasAvailability ? 'disponibles' : 'complet'}
                    </span>
                  </div>
                </div>

                {/* DESCRIPTION (si disponible) */}
                {chambreType.type?.description && (
                  <p className="text-sm text-gray-600 leading-relaxed mb-6 line-clamp-2">
                    {chambreType.type.description}
                  </p>
                )}

                {/* ========== ÉQUIPEMENTS SÉLECTIONNÉS ========== */}
                {chambreType.exemple_chambre?.equipements ? (
                  <div className="space-y-2 mb-6 h-24"> {/* ✅ AJOUT : h-24 pour hauteur fixe */}
                    <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">Équipements inclus</p>
                    <div className="flex flex-wrap gap-3 overflow-hidden"> {/* ✅ AJOUT : overflow-hidden */}
                      {chambreType.exemple_chambre.equipements.slice(0, 4).map((equip, i) => (
                        <div 
                          key={equip.id || i} 
                          className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                        >
                          <CheckCircle2 className="h-4 w-4 text-blue-500 flex-shrink-0" />
                          <span className="font-medium">{equip.nom}</span>
                        </div>
                      ))}
                      {chambreType.exemple_chambre.equipements.length > 4 && (
                        <div className="flex items-center text-xs text-gray-500 font-semibold">
                          +{chambreType.exemple_chambre.equipements.length - 4} autres
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  // ✅ AJOUT : Espace vide si pas d'équipements pour garder l'alignement
                  <div className="h-24 mb-6"></div>
                )}

                {/* ========== BOUTON RÉSERVATION ========== */}
                <button 
                  type="button"
                  onClick={scrollToSearchBar}
                  disabled={!hasAvailability}
                  className={`
                    w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 
                    transition-all duration-300 transform
                    ${hasAvailability
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 hover:shadow-xl hover:scale-105 active:scale-100'
                      : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }
                  `}
                  aria-label={`Réserver ${chambreType.type?.nom}`}
                >
                  {hasAvailability ? 'Réserver cette chambre' : 'Non disponible'}
                  {hasAvailability && (
                    <ArrowRight className="h-5 w-5 group-hover:translate-x-2 transition-transform" />
                  )}
                </button>
              </div>

              {/* Effet de brillance au hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 transform translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000 pointer-events-none"></div>
            </article>
          );
        })}
      </div>

      {/* ==================== CTA SECTION (si aucune disponibilité) ==================== */}
      {chambresStats?.total_disponible === 0 && (
        <div className="mt-12 p-8 bg-gradient-to-r from-gray-50 to-gray-100 rounded-3xl border-2 border-gray-200 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-3">Aucune chambre disponible pour le moment</h3>
          <p className="text-gray-600 mb-6">
            Modifiez vos dates de séjour pour voir les disponibilités ou contactez-nous pour plus d'informations.
          </p>
          <button
            type="button"
            onClick={scrollToSearchBar}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 hover:shadow-lg"
          >
            Modifier les dates
          </button>
        </div>
      )}
    </section>
  );
});

TypeChambresSection.displayName = 'TypeChambresSection';

export default TypeChambresSection;
import { Calendar } from 'lucide-react';

/**
 * 📅 Section Détails de la Réservation
 * Avec sélecteur de chambres en cartes visuelles
 */
const ReservationDetailsSection = ({
  formData,
  errors,
  availableRooms = [],
  onInputChange,
  isLoading = false 
}) => {
  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl md:rounded-2xl p-4 md:p-6">
      <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-3 md:mb-4 flex items-center gap-2">
        <Calendar className="h-4 w-4 md:h-5 md:w-5 text-blue-600" />
        Détails de la réservation
      </h3>

      <div className="space-y-3 md:space-y-4">
        {/* Dates */}
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          {['date_debut', 'date_fin'].map((field) => (
            <div key={field}>
              <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1 md:mb-2">
                {field === 'date_debut' ? 'date_debut' : 'date_fin'}
              </label>
              {isLoading ? (
                <div className="h-10 md:h-12 rounded-xl bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 animate-pulse" />
              ) : (
                <input
                  type="date"
                  name={field}
                  value={formData[field]}
                  onChange={onInputChange}
                  className="w-full px-3 py-2 md:px-4 md:py-3 border-2 border-gray-200 rounded-xl text-sm md:text-base bg-white"
                  readOnly
                />
              )}
            </div>
          ))}
        </div>

        {/* Sélection Chambre - Design Carte */}
        {/* Sélection Chambre - Design Grille Compacte */}
<div>
  <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2 md:mb-3">
    Sélectionner une chambre * ({availableRooms.filter(r => r.is_available).length} disponibles)
  </label>
  {isLoading ? (
  /* Skeleton grille chambres */
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-3">
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="rounded-xl overflow-hidden aspect-square relative">
        {/* Image skeleton */}
        <div
          className="w-full h-full bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 animate-pulse"
          style={{ animationDelay: `${i * 100}ms` }}
        />
        {/* Badge skeleton */}
        <div className="absolute top-2 right-2 w-12 h-4 rounded-full bg-slate-300/60 animate-pulse" />
        {/* Infos bas skeleton */}
        <div className="absolute bottom-0 left-0 right-0 p-2.5 space-y-1">
          <div className="w-10 h-6 rounded bg-slate-300/60 animate-pulse" />
          <div className="w-16 h-3 rounded bg-slate-300/40 animate-pulse" />
          <div className="w-14 h-4 rounded bg-slate-300/60 animate-pulse" />
        </div>
      </div>
    ))}
  </div>
) : availableRooms.length === 0 ? (
    <div className="text-center py-8 bg-white rounded-xl border-2 border-dashed border-gray-300">
      <svg className="h-12 w-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
      <p className="text-sm text-gray-500">Aucune chambre disponible pour ces dates</p>
    </div>
  ) : (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
      {availableRooms.map((room) => {
        const isSelected = formData.chambre_id === room.id;
        const isAvailable = room.is_available === true;
        
        return (
          <button
            key={room.id}
            type="button"
            onClick={() => {
              if (isAvailable) {
                onInputChange({
                  target: { name: 'chambre_id', value: room.id }
                });
              }
            }}
            disabled={!isAvailable}
            className={`
              relative group rounded-xl overflow-hidden transition-all duration-300
              ${isSelected && isAvailable
                ? 'ring-4 ring-blue-500 shadow-xl scale-105' 
                : isAvailable
                ? 'hover:ring-2 hover:ring-green-400 hover:shadow-lg hover:scale-102'
                : 'opacity-60 cursor-not-allowed'
              }
            `}
          >
            {/* Image de fond */}
            <div className="relative aspect-square">
              <img 
                src={room.image} 
                alt={`Chambre ${room.numero}`}
                className={`w-full h-full object-cover ${!isAvailable ? 'grayscale' : ''}`}
              />
              
              {/* Overlay gradient pour lisibilité */}
              <div className={`absolute inset-0 bg-gradient-to-t ${
                isSelected && isAvailable 
                  ? 'from-blue-900/90 via-blue-900/40 to-transparent' 
                  : isAvailable
                  ? 'from-gray-900/80 via-gray-900/30 to-transparent'
                  : 'from-gray-900/90 via-gray-700/50 to-gray-500/30'
              }`}></div>

              {/* Badge statut - Coin supérieur droit */}
              <div className="absolute top-2 right-2 z-10">
                {isSelected && isAvailable ? (
                  <div className="bg-blue-600 text-white text-[9px] font-bold px-2 py-1 rounded-full shadow-lg flex items-center gap-1">
                    <svg className="h-2.5 w-2.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Sélectionnée
                  </div>
                ) : isAvailable ? (
                  <div className="bg-green-500 text-white text-[9px] font-bold px-2 py-1 rounded-full shadow-lg">
                    ✓ Libre
                  </div>
                ) : (
                  <div className="bg-red-500 text-white text-[9px] font-bold px-2 py-1 rounded-full shadow-lg flex items-center gap-1">
                    <svg className="h-2.5 w-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    Occupée
                  </div>
                )}
              </div>

              {/* Informations chambre - En bas */}
              <div className="absolute bottom-0 left-0 right-0 p-2.5 text-white">
                {/* Numéro de chambre */}
                <div className={`text-xl md:text-2xl font-bold mb-0.5 ${
                  isSelected && isAvailable ? 'text-white' : 'text-white'
                }`}>
                  {room.numero}
                </div>
                
                {/* Type */}
                <div className="text-[10px] md:text-xs font-medium opacity-90 mb-1.5">
                  {room.type}
                  {room.capacite && isAvailable && (
                    <span className="ml-2">
                      <svg className="h-3 w-3 inline mr-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                      </svg>
                      {room.capacite}
                    </span>
                  )}
                </div>

                {/* Prix */}
                {isAvailable ? (
                  <div className={`text-sm md:text-base font-bold ${
                    isSelected ? 'text-yellow-300' : 'text-white'
                  }`}>
                    {room.prix_nuit} MAD
                    <span className="text-[9px] font-normal opacity-75 ml-1">/nuit</span>
                  </div>
                ) : (
                  <div className="text-[9px] text-red-200 font-medium flex items-center gap-1 mt-1">
                    {room.blocking_reason === 'en_attente' ? (
                      <>⏳ En attente</>
                    ) : room.blocking_reason === 'check-in' ? (
                      <>🔒 Check-in</>
                    ) : room.blocking_reason === 'confirmée' ? (
                      <>✓ Réservée</>
                    ) : (
                      <>❌ Indisponible</>
                    )}
                  </div>
                )}
              </div>

              {/* Indicateur de sélection (bordure animée) */}
              {isSelected && isAvailable && (
                <div className="absolute inset-0 border-4 border-blue-500 rounded-xl animate-pulse"></div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  )}
  
  {/* Info chambre sélectionnée */}
{formData.chambre_id ? (
  availableRooms.find(r => r.id === formData.chambre_id) && (
    <div className="mt-3 p-3 bg-blue-50 border-2 border-blue-200 rounded-xl animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          <span className="text-sm font-semibold text-blue-900">
            Chambre {availableRooms.find(r => r.id === formData.chambre_id)?.numero} sélectionnée
          </span>
        </div>
        <span className="text-lg font-bold text-blue-600">
          {availableRooms.find(r => r.id === formData.chambre_id)?.prix_nuit} MAD/nuit
        </span>
      </div>
    </div>
  )
) : (
  /* Message si rien n'est sélectionné */
  <div className="mt-3 p-3 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl">
    <p className="text-sm text-gray-500 text-center flex items-center justify-center gap-2">
      <span className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></span>
      Veuillez cliquer sur une chambre pour la choisir
    </p>
  </div>
)}
  
  {errors.chambre_id && (
    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
      <p className="text-red-600 text-xs md:text-sm flex items-center gap-1.5">
        <svg className="h-4 w-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
        {errors.chambre_id}
      </p>
    </div>
  )}
</div>

        {/* Nombre de personnes */}
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          <div>
            <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1 md:mb-2 flex items-center gap-1.5">
              <svg className="h-4 w-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
              </svg>
              Adultes
            </label>
            <select
              name="nombre_adultes"
              value={formData.nombre_adultes}
              onChange={onInputChange}
              className="w-full px-3 py-2 md:px-4 md:py-3 border-2 border-gray-200 rounded-xl text-sm md:text-base focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all"
            >
              {[1, 2, 3, 4].map(n => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1 md:mb-2 flex items-center gap-1.5">
              <svg className="h-4 w-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" />
              </svg>
              Enfants
            </label>
            <select
              name="nombre_enfants"
              value={formData.nombre_enfants}
              onChange={onInputChange}
              className="w-full px-3 py-2 md:px-4 md:py-3 border-2 border-gray-200 rounded-xl text-sm md:text-base focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all"
            >
              {[0, 1, 2, 3].map(n => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Style pour scrollbar personnalisée */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
};

ReservationDetailsSection.displayName = 'ReservationDetailsSection';

export default ReservationDetailsSection;
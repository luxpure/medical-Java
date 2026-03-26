import React from 'react';
import { X, Users, DollarSign, Home, CheckCircle2, Info, Layout } from 'lucide-react';
const API_BASE_URL = import.meta.env.VITE_STORAGE_URL ;
const DetailItem = ({ icon: Icon, label, value, colorClass }) => (
  <div className={`flex items-center gap-3 p-2 rounded-xl bg-gray-50 border border-gray-100`}>
    <div className={`p-2 rounded-lg shrink-0 ${colorClass}`}>
      <Icon className="h-5 w-5" />
    </div>
    <div className="min-w-0">
      <p className="text-[10px] sm:text-xs text-gray-500 font-medium uppercase tracking-wider truncate">{label}</p>
      <p className="text-sm sm:text-base font-bold text-gray-900 truncate">{value}</p>
    </div>
  </div>
);

const RoomTypeDetailModal = ({ isOpen, onClose, data, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-sm">
      {/* max-h-full + flex-col pour permettre le scroll interne sur mobile */}
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header avec Image - Hauteur adaptée pour mobile (h-40 vs h-56) */}
        <div className="relative h-40 sm:h-56 shrink-0 bg-gray-200">
          {isLoading ? (
            <div className="w-full h-full animate-pulse bg-gray-300" />
          ) : (
            <>
              <img 
                src={`${API_BASE_URL}${data.image_path.startsWith('/') ? '' : '/'}${data.image_path}`} 
                alt={data?.nom}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <button 
                onClick={onClose}
                className="absolute top-3 right-3 p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full text-white transition-colors z-10"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-4 left-4 right-4">
                <span className="px-2 py-0.5 bg-purple-600 text-white text-[10px] font-bold rounded-full mb-1 inline-block">
                  ID: #{data?.id}
                </span>
                <h2 className="text-xl sm:text-3xl font-extrabold text-white truncate">{data?.nom}</h2>
              </div>
            </>
          )}
        </div>

        {/* Contenu - Scrollable sur mobile */}
        <div className="p-4 sm:p-8 overflow-y-auto custom-scrollbar">
          {isLoading ? (
            <div className="space-y-4">
              <div className="h-4 bg-gray-100 rounded w-full animate-pulse" />
              <div className="h-4 bg-gray-100 rounded w-5/6 animate-pulse" />
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="h-16 bg-gray-50 rounded-xl animate-pulse" />
                <div className="h-16 bg-gray-50 rounded-xl animate-pulse" />
              </div>
            </div>
          ) : (
            <>
              {/* Description */}
              <div className="mb-6 sm:mb-8">
                <div className="flex items-center gap-2 mb-2 text-gray-900">
                  <Info className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600" />
                  <h4 className="text-sm sm:text-base font-bold">Description</h4>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed italic">
                  {data?.description || "Aucune description fournie pour ce type de chambre."}
                </p>
              </div>

              {/* Grille d'infos - 1 colonne sur mobile, 2 sur tablette+ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
                <DetailItem 
                  icon={Users} 
                  label="Capacité Maximum" 
                  value={`${data?.capacite_max} Personnes`}
                  colorClass="bg-blue-100 text-blue-600"
                />
                <DetailItem 
                  icon={DollarSign} 
                  label="Prix de Base" 
                  value={`${data?.prix_base} MAD / Nuit`}
                  colorClass="bg-emerald-100 text-emerald-600"
                />
                <DetailItem 
                  icon={Layout} 
                  label="Ordre d'affichage" 
                  value={`Position #${data?.ordre_affichage}`}
                  colorClass="bg-orange-100 text-orange-600"
                />
                <DetailItem 
                  icon={Home} 
                  label="Chambres" 
                  value={`${data?.chambres_count || 0} Unités`}
                  colorClass="bg-purple-100 text-purple-600"
                />
              </div>

              {/* Liste des chambres */}
              {data?.chambres?.length > 0 && (
                <div className="border-t border-gray-100 pt-5">
                  <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Chambres actives
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {data.chambres.map(chambre => (
                      <span key={chambre.chambre_id} className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold border border-gray-200">
                        N° {chambre.numero_chambre}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer fixe */}
        <div className="p-3 sm:p-4 bg-gray-50 border-t border-gray-100 flex justify-end shrink-0">
          <button 
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-100 transition-all shadow-sm active:scale-95"
          >
            Fermer l'aperçu
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoomTypeDetailModal;
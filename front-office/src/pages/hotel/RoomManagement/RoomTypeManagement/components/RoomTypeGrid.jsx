// components/hotel/RoomManagement/RoomTypeManagement/components/RoomTypeGrid.jsx
import { memo, useCallback } from 'react';
import { Edit2, Trash2, Home, Users, DollarSign, Eye } from 'lucide-react';

// Configuration de l'URL de base pour les médias
const API_BASE_URL = import.meta.env.VITE_STORAGE_URL ;
//const PLACEHOLDER_IMAGE = '/placeholder-room-type.jpg';

/**
 * 🔲 Grille principale des types de chambres
 */
const RoomTypeGrid = memo(({ 
  roomTypes = [],
  isLoading, 
  onEditRoomType, 
  onDeleteRoomType,
  onViewDetails,
  isDeleting 
}) => {
  
  // --- État de Chargement (Skeleton) ---
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-pulse">
            <div className="h-36 bg-gray-200 rounded-xl mb-4"></div>
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  // --- État Vide ---
  if (roomTypes.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border-2 border-dashed border-gray-200 p-12 text-center">
        <div className="max-w-md mx-auto">
          <div className="bg-gradient-to-br from-purple-100 to-pink-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Home className="h-10 w-10 text-purple-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Aucun type de chambre trouvé
          </h3>
          <p className="text-gray-600">
            Commencez par créer votre premier type de chambre pour organiser votre établissement.
          </p>
        </div>
      </div>
    );
  }

  // --- Affichage de la Grille ---
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {roomTypes.map((roomType) => (
        <RoomTypeCard
          key={roomType.id}
          roomType={roomType}
          onEdit={onEditRoomType}
          onDelete={onDeleteRoomType}
          onView={onViewDetails}
          isDeleting={isDeleting === roomType.id}
        />
      ))}
    </div>
  );
});

/**
 * 🃏 Carte individuelle pour un type de chambre
 */
const RoomTypeCard = memo(({ roomType, onEdit, onDelete,onView, isDeleting }) => {
  
  // Construction sécurisée de l'URL de l'image
  const imageUrl =`${API_BASE_URL}${roomType.image_path.startsWith('/') ? '' : '/'}${roomType.image_path}`
  return (
    <div className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 flex flex-col h-full">
      
      {/* 🖼️ Section Image */}
      <div className="relative h-36 overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100">
        <img
          src={imageUrl}
          alt={roomType.nom}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            e.target.onerror = null; // Évite la boucle infinie
          }}
        />
        
        {/* Overlay au survol */}
        <div 
          onClick={() => onView(roomType.id)} // Appel de la fonction de détail
          className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer"
        >
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-bold text-purple-600 uppercase tracking-wider">
              {roomType.chambres_count || 0} chambres
            </span>
            <div className="flex items-center gap-1 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full hover:bg-purple-600 hover:text-white transition-colors">
              <Eye className="h-3 w-3" />
              <span className="text-[10px] font-bold uppercase">Aperçu</span>
            </div>
          </div>
        </div>

        {/* Badge d'ordre (Position) */}
        <div className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md">
          <span className="text-xs font-bold text-purple-600">#{roomType.ordre_affichage}</span>
        </div>
      </div>

      {/* 📝 Contenu Textuel */}
      <div className="p-4 flex-grow flex flex-col">
        <h3 className="text-lg font-bold text-gray-900 mb-2 truncate group-hover:text-purple-600 transition-colors">
          {roomType.nom}
        </h3>

        {roomType.description && (
          <p className="text-xs text-gray-500 mb-4 line-clamp-2 leading-relaxed h-10">
            {roomType.description}
          </p>
        )}

        {/* 📊 Badges d'informations (Capacité & Prix) */}
        <div className="grid grid-cols-2 gap-1 mb-4">
          <div className="flex items-center gap-2 p-2 bg-blue-50/50 rounded-xl border border-blue-100/50">
            <div className="bg-blue-100 p-1.5 rounded-lg">
              <Users className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-blue-600/70 font-medium uppercase tracking-tighter">Max</p>
              <p className="text-xs font-bold text-gray-900 truncate">
                {roomType.capacite_max} pers.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 bg-emerald-50/50 rounded-xl border border-emerald-100/50">
            <div className="bg-emerald-100 p-1.5 rounded-lg">
              <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-emerald-600/70 font-medium uppercase tracking-tighter">Base</p>
              <p className="text-xs font-bold text-gray-900 truncate">
                {roomType.prix_base ? `${Math.round(roomType.prix_base)} MAD` : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* ⚙️ Barre d'actions */}
        <div className="flex items-center gap-2 pt-4 mt-auto border-t border-gray-50">
          <button
            onClick={() => onEdit(roomType)}
            className="flex-1 px-3 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 flex items-center justify-center gap-2 text-sm font-semibold transition-all shadow-sm active:scale-95"
          >
            <Edit2 className="h-3.5 w-3.5" />
            <span>Modifier</span>
          </button>
          
          <button
            onClick={() => onDelete(roomType.id)}
            disabled={isDeleting}
            className={`w-10 h-9 rounded-lg flex items-center justify-center transition-all shadow-sm active:scale-95 ${
              isDeleting
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-100'
            }`}
            title="Supprimer"
          >
            {isDeleting ? (
              <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></div>
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* 🎨 Ligne décorative de bas de carte */}
      <div className="h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 opacity-80"></div>
    </div>
  );
});

// Noms d'affichage pour le debug React DevTools
RoomTypeGrid.displayName = 'RoomTypeGrid';
RoomTypeCard.displayName = 'RoomTypeCard';

export default RoomTypeGrid;
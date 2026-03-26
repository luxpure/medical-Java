import React, { useMemo } from 'react';
import { Maximize, Users, Bed, Check, X, Shield } from 'lucide-react';
import RoomGallery from './RoomGallery';

const RoomCard = ({ room, onSelect, isSelected, nombreNuits }) => {
  // Formater les prix (simplifié)
  const formatPrice = (price) => {
    if (price == null) return 'N/A';
    return new Intl.NumberFormat('fr-MA').format(Math.round(price));
  };

  // Extraire les données essentielles de l'API
  const tarification = room.tarification || {};
  const prix = tarification.prix || {};
  const taxes = tarification.taxes || {};

  // Prix essentiels à afficher
  const prixEssentiels = useMemo(() => ({
    // Prix par nuit TTC
    parNuit: prix.par_nuit || room.prixParNuit || 0,
    
    // Total TTC pour le séjour
    total: prix.total || 0,
    
    // Nombre de nuits
    nuits: prix.nuits || nombreNuits || 1,
    
    // Taxes totales (pour info "TTC")
    taxesTotal: taxes.total || 0
  }), [room.prixParNuit, prix, taxes, nombreNuits]);

  // Badge de disponibilité simple
  const getStatusBadge = () => {
    if (!room.disponible) {
      return { text: 'Complet', color: 'bg-red-100 text-red-700' };
    }
    return { text: 'Disponible', color: 'bg-green-100 text-green-700' };
  };

  const statusBadge = getStatusBadge();

  // Politique d'annulation simplifiée
  const getCancellationText = () => {
    if (room.politiqueAnnulation === 'flexible') {
      return 'Annulation gratuite';
    }
    return 'Conditions standards';
  };

  return (
    <div className={`bg-white rounded-xl border-2 transition-all ${
      isSelected ? 'border-blue-600 shadow-lg' : 'border-gray-200 hover:border-blue-300'
    } ${!room.disponible ? 'opacity-70' : ''}`}>
      <div className="md:flex">
        {/* Images */}
        <div className="md:w-2/5">
          <RoomGallery images={room.images} typeChambre={room.type} />
        </div>
        
        {/* Contenu */}
        <div className="md:w-3/5 p-5">
          {/* En-tête */}
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{room.type}</h3>
              
              {/* Caractéristiques */}
              <div className="flex flex-wrap gap-2 mb-3">
                {room.superficie > 0 && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Maximize className="w-4 h-4 mr-1" />
                    {room.superficie} m²
                  </div>
                )}
                <div className="flex items-center text-sm text-gray-600">
                  <Users className="w-4 h-4 mr-1" />
                  {room.capaciteMax} pers.
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Bed className="w-4 h-4 mr-1" />
                  {room.lits}
                </div>
              </div>
            </div>
            
            {/* Statut */}
            <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusBadge.color}`}>
              {statusBadge.text}
            </span>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 mb-4">{room.description}</p>

          {/* Prix - SIMPLIFIÉ */}
          <div className="mb-4">
            {/* Prix par nuit */}
            <div className="mb-3">
              <div className="text-sm text-gray-500 mb-1">Prix par nuit</div>
              <div className="text-2xl font-bold text-gray-900">
                {formatPrice(prixEssentiels.parNuit)} <span className="text-lg text-gray-600">MAD</span>
              </div>
            </div>

            {/* Total pour le séjour */}
            <div className="mb-3">
              <div className="text-sm text-gray-500 mb-1">
                Total pour {prixEssentiels.nuits} nuit{prixEssentiels.nuits > 1 ? 's' : ''}
              </div>
              <div className="text-3xl font-bold text-blue-700">
                {formatPrice(prixEssentiels.total)} <span className="text-xl text-blue-600">MAD</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Toutes taxes comprises
              </div>
            </div>

            {/* Politique d'annulation */}
            <div className="flex items-center text-sm text-green-600 mb-4">
              <Shield className="w-4 h-4 mr-2" />
              {getCancellationText()}
            </div>
          </div>

          {/* Bouton d'action */}
          <div>
            <button
              onClick={() => room.disponible && onSelect(room)}
              disabled={!room.disponible}
              className={`w-full py-3 rounded-lg font-medium transition-all flex items-center justify-center ${
                isSelected
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : room.disponible
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isSelected ? (
                <>
                  <Check className="w-5 h-5 mr-2" />
                  Chambre sélectionnée
                </>
              ) : room.disponible ? (
                `Réserver - ${formatPrice(prixEssentiels.total)} MAD`
              ) : (
                <>
                  <X className="w-5 h-5 mr-2" />
                  Indisponible
                </>
              )}
            </button>
            
            {/* Note simple */}
            {room.disponible && (
              <p className="text-xs text-gray-500 text-center mt-2">
                Prix définitif • Aucun frais caché
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(RoomCard);
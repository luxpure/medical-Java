export const searchHelpers = {
  filterHotels: (hotels, filters) => {
    // Vérifier que hotels est un tableau
    if (!Array.isArray(hotels)) return [];
    
    return hotels.filter(hotel => {
      // Vérifier que l'hôtel existe
      if (!hotel) return false;
      
      // Filtre par destination
      if (filters?.destination && hotel.ville) {
        const hotelVille = hotel.ville.toLowerCase();
        const filterDest = filters.destination.toLowerCase();
        if (!hotelVille.includes(filterDest)) {
          return false;
        }
      }
      
      // Filtre par prix
      if (filters?.prixMin && hotel.prixParNuit < filters.prixMin) return false;
      if (filters?.prixMax && hotel.prixParNuit > filters.prixMax) return false;
      
      // Filtre par note
      if (filters?.noteMin && hotel.note < filters.noteMin) return false;
      
      // Filtre par type de chambre - VÉRIFIER SI LA PROPRIÉTÉ EXISTE
      if (Array.isArray(filters?.typeChambre) && filters.typeChambre.length > 0) {
        // Vérifier si l'hôtel a la propriété typeChambreDisponible
        if (!hotel.typeChambreDisponible || !filters.typeChambre.includes(hotel.typeChambreDisponible)) {
          return false;
        }
      }
      
      // Filtre par équipements - VÉRIFIER SI LA PROPRIÉTÉ EXISTE
      if (Array.isArray(filters?.equipements) && filters.equipements.length > 0) {
        // Vérifier que l'hôtel a des équipements
        if (!Array.isArray(hotel.equipements)) return false;
        
        const hasAllEquipements = filters.equipements.every(eq => 
          hotel.equipements.includes(eq)
        );
        if (!hasAllEquipements) return false;
      }
      
      // Filtre par services - VÉRIFIER SI LA PROPRIÉTÉ EXISTE
      if (Array.isArray(filters?.services) && filters.services.length > 0) {
        // Vérifier que l'hôtel a des services
        if (!Array.isArray(hotel.services)) return false;
        
        const hasAllServices = filters.services.every(srv => 
          hotel.services.includes(srv)
        );
        if (!hasAllServices) return false;
      }
      
      // Filtre par distance
      if (filters?.distanceMax && hotel.distanceCentre > filters.distanceMax) return false;
      
      // Filtre par politique d'annulation - VÉRIFIER SI LA PROPRIÉTÉ EXISTE
      if (Array.isArray(filters?.politiqueAnnulation) && filters.politiqueAnnulation.length > 0) {
        // Vérifier que l'hôtel a une politique d'annulation
        if (!hotel.politiqueAnnulation || !filters.politiqueAnnulation.includes(hotel.politiqueAnnulation)) {
          return false;
        }
      }
      
      // Filtre par étoiles - AJOUTER CETTE PARTIE SI VOTRE FILTRE A DES ÉTOILES
      if (Array.isArray(filters?.etoiles) && filters.etoiles.length > 0) {
        if (!filters.etoiles.includes(hotel.etoiles)) return false;
      }
      
      return true;
    });
  },
  
  sortHotels: (hotels, sortBy) => {
    // Vérifier que hotels est un tableau
    if (!Array.isArray(hotels)) return [];
    
    const sorted = [...hotels];
    
    switch(sortBy) {
      case 'prix-asc':
        return sorted.sort((a, b) => (a.prixParNuit || 0) - (b.prixParNuit || 0));
      case 'prix-desc':
        return sorted.sort((a, b) => (b.prixParNuit || 0) - (a.prixParNuit || 0));
      case 'note':
        return sorted.sort((a, b) => (b.note || 0) - (a.note || 0));
      case 'distance':
        return sorted.sort((a, b) => (a.distanceCentre || 0) - (b.distanceCentre || 0));
      case 'popularite':
        return sorted.sort((a, b) => (b.nombreAvis || 0) - (a.nombreAvis || 0));
      case 'recommande':
        return sorted.sort((a, b) => {
          // Valeurs par défaut pour éviter les NaN
          const noteA = a.note || 0;
          const noteB = b.note || 0;
          const distanceA = a.distanceCentre || 1; // Éviter division par 0
          const distanceB = b.distanceCentre || 1;
          const premiumA = a.premium ? 0.2 : 0;
          const premiumB = b.premium ? 0.2 : 0;
          
          const scoreA = (noteA * 0.6) + ((1/distanceA) * 20) + premiumA;
          const scoreB = (noteB * 0.6) + ((1/distanceB) * 20) + premiumB;
          return scoreB - scoreA;
        });
      default:
        return sorted;
    }
  }
};
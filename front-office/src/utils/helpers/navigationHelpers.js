// utils/helpers/navigationHelpers.js

export const navigationHelpers = {
  /**
   * Naviguer vers la recherche d'hôtel en nettoyant tout
   */
  goToFreshHotelSearch: (navigate) => {
    // Nettoyer le localStorage
    localStorage.removeItem('reservation_draft');
    localStorage.removeItem('searchParams');
    localStorage.removeItem('bookingData');
    
    // Naviguer en remplaçant l'historique
    navigate('/agence/hotel-search', {
      replace: true,
      state: null
    });
  },

  /**
   * Naviguer vers la recherche avec des paramètres
   */
  goToHotelSearch: (navigate, searchParams) => {
    navigate('/agence/hotel-search', {
      state: { searchParams }
    });
  }
};
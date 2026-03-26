export const hotelHelpers = {
  calculateTotalPrice: (prixParNuit, nombreNuits, nombreChambres = 1) => {
    return prixParNuit * nombreNuits * nombreChambres;
  },
  
  calculateCommission: (montantTotal, tauxCommission) => {
    return (montantTotal * tauxCommission) / 100;
  },
  
  formatDate: (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  },
  
  calculateNights: (dateDebut, dateFin) => {
    const start = new Date(dateDebut);
    const end = new Date(dateFin);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  },
  
  getPolitiqueColor: (politique) => {
    const colors = {
      'flexible': 'text-green-600 bg-green-50 border-green-200',
      'moderee': 'text-orange-600 bg-orange-50 border-orange-200',
      'stricte': 'text-red-600 bg-red-50 border-red-200'
    };
    return colors[politique] || 'text-gray-600 bg-gray-50 border-gray-200';
  }
};
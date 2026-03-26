// src/pages/ReservationPage/utils/priceCalculations.js

/**
 * Calculer le nombre de nuits
 */
export const calculateNights = (checkIn, checkOut) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

/**
 * ✅ NOUVEAU: Calculer les totaux à partir des données BACKEND
 * Le backend a déjà fait les calculs avec la tarification dynamique
 */
export const calculateTotals = (selectedRoom, searchParams, selectedServices = []) => {
  if (!selectedRoom || !searchParams) {
    return {
      nights: 0,
      chambreHT: 0,
      servicesTotal: 0,
      totalHT: 0,
      tva: 0,
      taxeSejour: 0,
      totalTTC: 0
    };
  }

  // ✅ UTILISER les données déjà calculées par le backend
  const decomposition = selectedRoom.decomposition || {};
  const taxes = selectedRoom.taxes || {};

  // Calculer le total des services
  const servicesTotal = selectedServices.reduce((total, service) => {
    return total + (service.price * service.quantity);
  }, 0);

  // ✅ Extraire les montants du backend (tarification dynamique)
  const chambreHT = decomposition.prix_base || selectedRoom.prix_base_ht || 0;
  const tva = decomposition.tva || taxes.tva?.montant || 0;
  const taxeSejour = decomposition.taxe_sejour || taxes.sejour?.montant || 0;
  const totalHT = chambreHT + servicesTotal;
  
  // ✅ TVA sur le total (chambre + services)
  const tauxTVA = (taxes.tva?.taux || 10) / 100; // Convertir 10 → 0.10
  const tvaServices = servicesTotal * tauxTVA;
  const tvaTotal = tva + tvaServices;
  
  // ✅ Total TTC = HT + TVA totale + Taxe séjour
  const totalTTC = totalHT + tvaTotal + taxeSejour;

  return {
    nights: selectedRoom.nights || calculateNights(searchParams.check_in, searchParams.check_out),
    chambreHT: Math.round(chambreHT * 100) / 100,
    servicesTotal: Math.round(servicesTotal * 100) / 100,
    totalHT: Math.round(totalHT * 100) / 100,
    tva: Math.round(tvaTotal * 100) / 100,
    tauxTVA: tauxTVA,
    taxeSejour: Math.round(taxeSejour * 100) / 100,
    totalTTC: Math.round(totalTTC * 100) / 100
  };
};

/**
 * Formater un montant en devise
 */
export const formatPrice = (amount, currency = 'MAD') => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

/**
 * Formater une date
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });
};
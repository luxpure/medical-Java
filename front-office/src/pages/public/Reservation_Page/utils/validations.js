// src/pages/ReservationPage/utils/validations.js

/**
 * Valider les données client
 */
export const validateClientData = (data) => {
  const errors = {};

  // Email
  if (!data.email) {
    errors.email = 'L\'email est requis';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Email invalide';
  }

  // Prénom
  if (!data.prenom || data.prenom.trim().length < 2) {
    errors.prenom = 'Le prénom est requis (min. 2 caractères)';
  }

  // Nom
  if (!data.nom || data.nom.trim().length < 2) {
    errors.nom = 'Le nom est requis (min. 2 caractères)';
  }

  // Téléphone
  if (!data.telephone) {
    errors.telephone = 'Le téléphone est requis';
  } else if (!/^[+]?[\d\s-]{8,}$/.test(data.telephone)) {
    errors.telephone = 'Numéro de téléphone invalide';
  }

  // Pays
  if (!data.pays) {
    errors.pays = 'Le pays est requis';
  }

  // Document
  if (data.type_document && !data.document_number) {
    errors.document_number = 'Le numéro de document est requis';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Valider la disponibilité d'une chambre
 */
export const validateRoomAvailability = async (chambreId, checkIn, checkOut) => {
  try {
    const response = await fetch('/api/booking/availability/check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chambre_id: chambreId,
        check_in: checkIn,
        check_out: checkOut
      })
    });

    const result = await response.json();
    return result.available;
  } catch (error) {
    console.error('Erreur vérification disponibilité:', error);
    return false;
  }
};

import validator from 'validator';

// Validation
export const validateReservation = (reservation, step) => {
  const errors = {};
  
  switch (step) {
    case 1:
      const clientErrors = validateClient(reservation.client);
      if (!clientErrors.isValid) {
        errors.client = clientErrors.errors;
      }
      break;
      
    case 2:
      if (!reservation.stay.checkIn || !reservation.stay.checkOut) {
        errors.stay = 'Les dates de séjour sont requises';
      } else if (new Date(reservation.stay.checkIn) >= new Date(reservation.stay.checkOut)) {
        errors.stay = 'La date de départ doit être après la date d\'arrivée';
      }
      break;
      
    
  }
  
  return errors;
};

export const validateClient = (client) => {
  const errors = [];
  if (!client.prenom?.trim()) errors.push('Prénom requis');
  if (!client.nom?.trim()) errors.push('Nom requis');
  
  if (client.email && !validator.isEmail(client.email)) {
    errors.push('Email invalide');
  }
  
  if (client.telephone && !validator.isMobilePhone(client.telephone, 'any')) {
    errors.push('Téléphone invalide');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// ===============================================================
// VALIDATION D’UN CHAMP UNIQUE
// ===============================================================
export const validateField = (fieldName, value, config = {}) => {
  const rules = config[fieldName];

  if (!rules) return { isValid: true, error: null };

  const trimmed = typeof value === "string" ? value.trim() : value;

  // ---------------------------------------------------------------
  // required
  // ---------------------------------------------------------------
  if (rules.required && (!trimmed || trimmed === "")) {
    return { isValid: false, error: "Ce champ est requis" };
  }

  // ---------------------------------------------------------------
  // minLength
  // ---------------------------------------------------------------
  if (rules.minLength && trimmed.length < rules.minLength) {
    return {
      isValid: false,
      error: `Minimum ${rules.minLength} caractères`,
    };
  }

  // ---------------------------------------------------------------
  // maxLength
  // ---------------------------------------------------------------
  if (rules.maxLength && trimmed.length > rules.maxLength) {
    return {
      isValid: false,
      error: `Maximum ${rules.maxLength} caractères`,
    };
  }

  // ---------------------------------------------------------------
  // Type : email
  // ---------------------------------------------------------------
  if (rules.type === "email") {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (trimmed && !emailRegex.test(trimmed)) {
      return { isValid: false, error: "Adresse email invalide" };
    }
  }

  // ---------------------------------------------------------------
  // Type : phone
  // ---------------------------------------------------------------
  if (rules.type === "phone") {
    const phoneRegex = /^[0-9+()\-\s]{6,20}$/;
    if (trimmed && !phoneRegex.test(trimmed)) {
      return { isValid: false, error: "Numéro de téléphone invalide" };
    }
  }

  // ---------------------------------------------------------------
  // Type : date + max date
  // ---------------------------------------------------------------
  if (rules.type === "date") {
    if (trimmed && isNaN(new Date(trimmed).getTime())) {
      return { isValid: false, error: "Date invalide" };
    }

    if (rules.max && trimmed > rules.max) {
      return { isValid: false, error: "Date trop récente" };
    }
  }

  // ---------------------------------------------------------------
  // Tout est OK
  // ---------------------------------------------------------------
  return { isValid: true, error: null };
};


export const validatePayment = (payment) => {
  if (payment.method === 'credit_card') {
    return validator.isCreditCard(payment.cardNumber) &&
           validator.isDate(payment.expiryDate) &&
           validator.isLength(payment.cvv, { min: 3, max: 4 });
  }
  return true;
};

// Calculs
export const calculateTotal = (reservation) => {
  const { pricing } = reservation;
  
  const subtotal = pricing.roomPrice + pricing.extrasTotal;
  const afterDiscount = subtotal * (1 - pricing.discount / 100);
  const afterCommission = afterDiscount * (1 + pricing.commission / 100);
  const total = afterCommission * (1 + pricing.taxes / 100);
  
  return Math.round(total * 100) / 100;
};

export const calculateNights = (checkIn, checkOut) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
};

// Sécurité
export const sanitizeReservationData = (reservation) => {
  const sanitized = { ...reservation };
  
  // Sanitize les champs de texte
  Object.keys(sanitized.client).forEach(key => {
    if (typeof sanitized.client[key] === 'string') {
      sanitized.client[key] = sanitized.client[key].trim();
    }
  });
  
  // Supprimer les données sensibles du paiement
  if (sanitized.payment) {
    sanitized.payment.cardNumber = maskCardNumber(sanitized.payment.cardNumber);
    sanitized.payment.cvv = '';
  }
  
  return sanitized;
};

export const maskCardNumber = (cardNumber) => {
  if (!cardNumber) return '';
  const last4 = cardNumber.slice(-4);
  return `**** **** **** ${last4}`;
};

// Formattage
export const formatCurrency = (amount, currency = 'EUR') => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2
  }).format(amount);
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};
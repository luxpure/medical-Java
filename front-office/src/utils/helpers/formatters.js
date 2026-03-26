export const formatCurrency = (amount, decimals = 0) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(amount);
};

// Utilitaires de formatage
export const formatters = {
  currency: (value) => {
    return new Intl.NumberFormat('fr-MA', {
      style: 'currency',
      currency: 'MAD',
      minimumFractionDigits: 0,
    }).format(value);
  },
  
  percentage: (value) => {
    return `${value.toFixed(1)}%`;
  },
  
  number: (value) => {
    return new Intl.NumberFormat('fr-MA').format(value);
  },
  
  date: (date) => {
    return new Intl.DateTimeFormat('fr-MA', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(date));
  },
  
  dateTime: (date) => {
    return new Intl.DateTimeFormat('fr-MA', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  }
};
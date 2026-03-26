// ✅ CONSTANTES PARTAGÉES
export const QUERY_KEYS = {
  HOTEL_INFO: ['hotelInfo'],
  HOTEL_OPTIONS: ['hotelOptions'],
  COMPLETION_STATS: ['completionStats']
};

export const OPTIMISTIC_CONFIG = {
  staleTime: 10 * 60 * 1000,
  gcTime: 15 * 60 * 1000,
};

export const UPLOAD_CONFIG = {
  MAX_FILE_SIZE: 5 * 1024 * 1024,
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp']
};

// ✅ TYPES DE CHAMPS SPÉCIAUX
export const SPECIAL_FIELDS = {
  BOOLEAN: ['animaux_acceptes'],
  ARRAY: ['modalites_paiement'],
  NUMBER: ['nombre_chambres_total', 'nombre_etages', 'annee_construction', 'delai_paiement_hotel']
};
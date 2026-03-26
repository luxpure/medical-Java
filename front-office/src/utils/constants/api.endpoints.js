export const API_BASE_URL  = 'http://localhost:8000/api'; //import.meta.env.VITE_API_URL ||

/** ================== AUTHENTICATION ================== */
export const AUTH_ENDPOINTS = {
  REGISTER: "/auth/register",
  LOGIN: "/auth/login",
  LOGOUT: "/auth/logout",
  VERIFY_EMAIL: "/auth/email/verify",
  VERIFY_ADMIN_CODE: '/auth/verify-admin-code',
  PROFILE: "/auth/user",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
};
/** ================== Moteur de recherhce pour les clients ================== */
export const BOOKING_ENGINE_ENDPOINTS = {
   //ENDPOINTS pour le booking engine
  HOTEL_BASIC_INFO: (slug) => `/booking/hotels/${slug}/info`,
  CONTACT_HOTEL:`/hotel/contact`,
  HOTEL_SEARCH: (slug) => `/booking/hotels/${slug}/search`,
  //QUICK_AVAILABILITY_CHECK: '/booking/availability/check',
  CREATE_RESERVATION: '/booking/reservations/create', // ← CORRIGÉ
  CREATE_PAYMENT_INTENT: '/booking/payment-intent', // ← NOUVEAU
  CONFIRM_PAYMENT: '/booking/confirm-payment', // ← NOUVEAU

  //HOTEL_SERVICES: (hotelId) => `/booking/hotels/${hotelId}/services`,

  
}

/** ================== HOTEL ================== */
export const HOTEL_ENDPOINTS = {
  // Infos générales
  INFO: "/hotel/info",
  COMPLETE_INFO: "/hotel/complete-info",
  UPDATE_INFO: "/hotel/update-info",
  DASHBOARD: "/hotel/dashboard",
  STATISTICS: "/hotel/statistics",

  // Services / équipements / règles
  HOTEL_EQUIPEMENTS: "/hotel/equipements",
  HOTEL_SERVICES: "/hotel/services",
  HOTEL_REGLES_MAISON: "/hotel/regles-maison",
  
  // Photos
  UPLOAD_PHOTO: "/hotel/photos",
  DELETE_PHOTO: (photoId) => `/hotel/photos/${photoId}`,
  COMPLETION_STATS: '/hotel/completion-stats',

  /** ================== ROOMS ================== */
  ROOMS: "/hotel/chambres",
  ROOM_DETAIL: (id) => `/hotel/chambres/${id}`,
  ROOM_TYPES: "/hotel/chambres/types",
  ROOM_EQUIPMENTS: "/hotel/chambres/equipements",
  EXPORT_ROOM_EXCEL: '/hotel/chambres/export-excel',
  EXPORT_ROOM_PDF: '/hotel/chambres/export-pdf',
  /** ================== ROOMS_TYPES ================== */
  ROOM_TYPE_LIST: "/hotel/TypeChambre",
  ROOM_TYPE_STATS: '/hotel/TypeChambre/stats',
  ROOM_TYPE_DETAIL: (id) => `/hotel/TypeChambre/${id}`,
  ROOM_TYPE_STORE: "/hotel/TypeChambre",
  ROOM_TYPE_UPDATE: (id) => `/hotel/TypeChambre/${id}`,
  ROOM_TYPE_DESTROY: (id) => `/hotel/TypeChambre/${id}`,

  /** ================== SERVICES EXTRAS (SPA, RESTAURANT, etc.) ================== */
  SERVICES: {
    // Liste & recherche
    LIST: "/hotel/services/list",
    CREATE: "/hotel/services/create",
    DETAIL: (id) => `/hotel/services/show/${id}`,
    UPDATE:(id)=> `/hotel/services/update/${id}`,
    DELETE:(id)=> `/hotel/services/delete/${id}`,
    CATEGORIES: "/hotel/services/categories",
    POPULAR: "/hotel/services/popular",
    TOGGLE_STATUS:(id)=>`/hotel/services/${id}/toggle-status`,
    TOGGLE_POPULAR:(id)=>`/hotel/services/${id}/toggle-popular`,
    AVAILABLE_SLOTS:(id)=>`/hotel/services/${id}/available-slots`,
    CHECK_CONFLICTS:(id)=>`/hotel/services/${id}/check-conflicts`,
    STATISTICS: (id) => `/hotel/services/${id}/statistics`,
  },

  /** ================== RÉSERVATIONS DE SERVICES ================== */
  RESERVATION_SERVICES: {
    //active reservation d'hebergment 
    ACTIVE_RESERVATION: "/hotel/reservation-services/active-reservations",

    // CRUD
    LIST: "/hotel/reservation-services",
    CREATE: "/hotel/reservation-services",
    DETAIL: (id) => `/hotel/reservation-services/${id}`,
    HISTORY: (id) => `/hotel/reservation-services/${id}/history`,
    
    // Actions
    CONFIRM: (id) => `/hotel/reservation-services/${id}/confirm`,
    CANCEL: (id) => `/hotel/reservation-services/${id}/cancel`,
    COMPLETE: (id) => `/hotel/reservation-services/${id}/complete`,
    START: (id) => `/hotel/reservation-services/${id}/start`,
    CLOSE: (id) => `/hotel/reservation-services/${id}/close`,
    
    // Paiement & Réductions
    UPDATE_PAYMENT: (id) => `/hotel/reservation-services/${id}/payment`,
    APPLY_DISCOUNT: (id) => `/hotel/reservation-services/${id}/discount`,
    
    // Personnel
    ASSIGN_STAFF: (id) => `/hotel/reservation-services/${id}/assign-staff`,
  },

  /** ================== RESERVATIONS ================== */
  AVAILABLE_CHAMBRE: "/hotel/reservations/Chambre/disponibles",
  RESERVATIONS: "/hotel/reservations",
  UPDATE_RESERVATION: (id) => `/hotel/reservations/${id}`,
  PAYE_RESERVATION: (id) => `/hotel/reservations/${id}/payment`,
  UPDATE_RESERVATION_STATUS: (id) => `/hotel/reservations/${id}/status`,
  ADD_EXTRAS: (reservationId) => `/hotel/reservations/${reservationId}/extras`,

  /** ================== Calendrie PMS ================== */
  GET_ROOMTYPES_PMS: "/hotel/calendrier/room-types",
  GET_CHAMBERS_PMS: "/hotel/calendrier/chambres",
  GET_RESERVATION_PMS: "/hotel/calendrier/reservations",
  CREATE_RESERVATION_PMS:"/hotel/calendrier/reservations",
  SEARCH_CLIENT_PMS: "/hotel/calendrier/clients/search",

  /** ================== FACTURES ================== */
  FACTURES_LISTE: "/hotel/factures",
  FACTURES_SUMMARY: "/hotel/factures/summary",
  DOWNLOAD_FACTURE_BY_RESERVATION: (reservationId) => `/hotel/factures/download/reservation/${reservationId}`,
  DOWNLOAD_FACTURE_BY_NATURE: (reservationId, nature) => `/hotel/factures/download/nature/${reservationId}/${nature}`,
  SEND_FACTURE_EMAIL: (factureId) => `/hotel/factures/${factureId}/send-email`,

  /** ================== PAIEMENTS ================== */
  ADD_PAIEMENT: (factureId) => `/hotel/factures/${factureId}/paiements`,
  PAYMENTS_LISTE: "/hotel/paiements",
  PAYMENT_DETAIL: (paiementId) => `/hotel/paiements/${paiementId}`,
  PAYMENTS_STATS: "/hotel/paiements/stats",
  DOWNLOAD_RECIPT: (paiementId) => `/hotel/paiements/${paiementId}/recu`,

  /** ================== dashboard ================== */
  REPORTS_SUMMARY: "/hotel/dashboard/statistics",
  REPORTS_EXPORT: "/hotel/dashboard/reports-pdf",
  STATISTICS_CHARTS: "/hotel/dashboard/charts",
  RECENT_RESERVATIONS: "/hotel/dashboard/recent-reservations",

  /** ================== CLIENTS ================== */
  LIST: "/hotel/clients",
  DETAILS:(id)=>`/hotel/clients/${id}`,
  STATISTICS: '/hotel/clients/statistics', 
  EXPORT_EXCEL: '/hotel/clients/export-excel',
  EXPORT_PDF: '/hotel/clients/export-pdf',


  /** ================== Messages ================== */
  LIST_MESSAGES: "/hotel/contact/messages",
  STATS_MESSAGES:"/hotel/contact/stats",
  DETAILS_MESSAGE:(messageId)=>`/hotel/contact/messages/${messageId}`, 
  MARK_MESSAGE_AS_READ:(messageId)=>`/hotel/contact/messages/${messageId}/mark-as-read`,
  MARK_ALL_MESSAGE_READ: '/hotel/contact/messages/mark-multiple-as-read',
  UPDATE_STATUT_MESSAGE:(messageId)=>`/hotel/contact/messages/${messageId}/status`,
  DELETE_MESSAGE:(messageId)=>`/hotel/contact/messages/${messageId}`,
  EXPORT_MESSAGES:"/hotel/contact/messages/export/csv",
  REPONDRE_MESSAGE: (messageId) => `/hotel/contact/messages/${messageId}/repondre`,


    // 🔥 NOUVEAUX - Booking Engine B2C
  //GET_HOTEL_PUBLIC: (slug) => `/search/hotels/${slug}`,
  //GET_HOTEL_AMENITIES: (slug) => `/hotels/${slug}/amenities`,
  //GET_HOTEL_ROOMS: (slug) => `/hotels/${slug}/chambres`,
  //CHECK_AVAILABILITY: (slug) => `/hotels/${slug}/check-availability`,
  //CREATE_BOOKING_PUBLIC: '/reservations/public'

};

/** ================== ADMIN ================== */
export const ADMIN_ENDPOINTS = {
  USERS: "/admin/users",
  HOTELS: "/admin/hotels",
};

/** ================== AGENCY ================== */
export const AGENCY_ENDPOINTS = {
  COMPLET_INFO: "/agence/complete-info",
  AGENCE_INFOS:"/agence/info",
  UPDATE_AGENCE_INFO:"/agence/infos/update",
  SEARCH_HOTELS: '/agence/hotel-search',
  HOTEL_DETAILS: (slug) => `/agence/hotel-search/detail/${slug}`,
  HOTEL_SERVICES: (hotelId) => `/agence/hotel/${hotelId}/services`,
  QUICK_SEARCH:"/agence/clients/search",
  GETRECENT_CLIENTS:"/agence/clients/recent",
  CREATE_RESERVATION: "/agence/reservation/create",

  // factures


  /*ADVANCED_SEARCH:"/agence/clients/advanced-search",
  ",
  CHECK_EMAIL:"/agence/clients/check-email",
  CHECK_DUPLICATE:"/agence/clients/check-duplicates",
  GET_STATS:"/agence/clients/stats",
  ADD_CLIENT:"/agence/clients/store",*/
};

export const FACTURE_ENDPOINTS = {
  DOWNLOAD: (factureId) => `/agence/factures/${factureId}/download`,
  REGENERATE: (factureId) => `/agence/factures/${factureId}/regenerate`,
  LIST_FACTURE_AGENCE: "/agence/factures",
  DETAILS_FACTURE_AGENCE: (id) => `/agence/factures/${id}`,
  STATS_FACTURE_AGENCE: "/agence/factures/stats/dashboard",
  DOWNLOAD_PDF_FACTURE_AGENCE: (id) => `/agence/factures/${id}/pdf`,
  EXPORT_CSV_FACTURE_AGENCE: "/agence/factures/export/csv",
};


// 🆕 ENDPOINTS PAIEMENT
export const PAYMENT_ENDPOINTS = {
  CREATE_INTENT: "/payment/create-intent",
  VERIFY_INTENT: (paymentIntentId) => `/payment/verify/${paymentIntentId}`,
};


/** ================== NOTIFICATIONS ================== */
export const NOTIFICATION_ENDPOINTS = {
  LIST: '/notifications',
  STATS: '/notifications/stats',
  MARK_AS_READ: (id) => `/notifications/${id}/read`,
  MARK_ALL_READ: '/notifications/mark-all-read',
  DELETE: (id) => `/notifications/${id}`,
}

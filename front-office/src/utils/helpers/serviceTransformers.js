export const transformServiceData = (apiService) => {
  return {
    id: apiService.services_id || apiService.id,
    name: apiService.name,
    description: apiService.description,
    category: apiService.category_id, // ID numérique de la catégorie
    categoryName: apiService.category?.name || '', // Nom de la catégorie
    price: parseFloat(apiService.price || 0),
    currency: apiService.currency || 'MAD',
    duration: apiService.duration || null,
    perPerson: Boolean(apiService.per_person),
    maxQuantity: apiService.max_quantity || 10,
    isPopular: Boolean(apiService.is_popular),
    isActive: Boolean(apiService.is_active),
    availableDays: apiService.available_days || [],
    availableHours: apiService.available_hours || null,
    images: apiService.images || [],
    termsConditions: apiService.terms_conditions || '',
    
    // Propriétés pour le calcul
    quantity: 1,
    total: parseFloat(apiService.price || 0)
  };
};

/**
 * Transforme les catégories API
 */
export const transformCategoryData = (apiCategory) => {
  return {
    id: apiCategory.id,
    icon: apiCategory.icon,
    name: apiCategory.name,
    services: (apiCategory.services || []).map(transformServiceData)
  };
};
import { useCallback, useMemo } from 'react';

export const useFormValidation = (validationConfig) => {
  // Validation d'un champ unique
  const validateField = useCallback((field, value, config = validationConfig) => {
    const fieldConfig = config[field];
    
    if (!fieldConfig) {
      return { isValid: true, error: null };
    }
    
    // Vérification required
    if (fieldConfig.required && (!value || value.trim() === '')) {
      return { isValid: false, error: 'Ce champ est obligatoire' };
    }
    
    // Vérification longueur minimale
    if (fieldConfig.minLength && value && value.length < fieldConfig.minLength) {
      return { 
        isValid: false, 
        error: `Minimum ${fieldConfig.minLength} caractères` 
      };
    }
    
    // Vérification longueur maximale
    if (fieldConfig.maxLength && value && value.length > fieldConfig.maxLength) {
      return { 
        isValid: false, 
        error: `Maximum ${fieldConfig.maxLength} caractères` 
      };
    }
    
    // Validation email
    if (fieldConfig.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return { isValid: false, error: 'Format d\'email invalide' };
      }
    }
    
    // Validation téléphone (basique)
    if (fieldConfig.type === 'phone' && value) {
      const phoneRegex = /^[\+]?[0-9\s\-\(\)\.]{10,}$/;
      if (!phoneRegex.test(value)) {
        return { isValid: false, error: 'Numéro de téléphone invalide' };
      }
    }
    
    // Validation date
    if (fieldConfig.type === 'date' && value) {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return { isValid: false, error: 'Date invalide' };
      }
      
      if (fieldConfig.max && value > fieldConfig.max) {
        return { isValid: false, error: 'Date trop récente' };
      }
    }
    
    return { isValid: true, error: null };
  }, [validationConfig]);
  
  // Validation du formulaire complet
  const validateForm = useCallback((formData) => {
    const errors = {};
    let isValid = true;
    
    Object.keys(validationConfig).forEach(field => {
      const validation = validateField(field, formData[field]);
      
      if (!validation.isValid) {
        errors[field] = validation.error;
        isValid = false;
      }
    });
    
    return { isValid, errors };
  }, [validationConfig, validateField]);
  
  // Mémoïser les fonctions
  return useMemo(() => ({
    validateField,
    validateForm
  }), [validateField, validateForm]);
};
// src/utils/validators/auth.validator.js

import { validateEmail, validatePassword } from "../helpers/validation";

export const authValidator = {
  register: {
    validate: async (data) => {
      const errors = {};

      if (!data.nom?.trim()) errors.nom = "Le nom est requis";
      if (!data.prenom?.trim()) errors.prenom = "Le prénom est requis";
      if (!data.email?.trim()) {
        errors.email = "L'email est requis";
      } else if (!validateEmail(data.email)) {
        errors.email = "Format d'email invalide";
      }
      if (!data.telephone?.trim()) errors.telephone = "Le téléphone est requis";
      if (!data.password) {
        errors.password = "Le mot de passe est requis";
      } else if (!validatePassword(data.password)) {
        errors.password = "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre";
      }
      if (data.password !== data.password_confirmation) {
        errors.password_confirmation = "Les mots de passe ne correspondent pas";
      }
      if (!data.role) errors.role = "Le rôle est requis";

      return {
        isValid: Object.keys(errors).length === 0,
        errors
      };
    }
  },

  login: {
    validate: async (data) => {
      const errors = {};

      if (!data.email?.trim()) {
        errors.email = "L'email est requis";
      } else if (!validateEmail(data.email)) {
        errors.email = "Format d'email invalide";
      }
      if (!data.password) {
        errors.password = "Le mot de passe est requis";
      }

      return {
        isValid: Object.keys(errors).length === 0,
        errors
      };
    }
  },

  verifyAdminCode: {
    validate: async (data) => {
      const errors = {};

      if (!data.idUtilisateur) {
        errors.idUtilisateur = "L'identifiant utilisateur est requis";
      }
      if (!data.code?.trim()) {
        errors.code = "Le code de vérification est requis";
      } else if (data.code.length !== 6) {
        errors.code = "Le code doit contenir 6 chiffres";
      }

      return {
        isValid: Object.keys(errors).length === 0,
        errors
      };
    }
  },

  // 🔥 NOUVELLE VALIDATION : Forgot Password
  forgotPassword: {
    validate: async (data) => {
      const errors = {};

      if (!data.email?.trim()) {
        errors.email = "L'email est requis";
      } else if (!validateEmail(data.email)) {
        errors.email = "Format d'email invalide";
      }

      return {
        isValid: Object.keys(errors).length === 0,
        errors
      };
    }
  },

  // 🔥 NOUVELLE VALIDATION : Reset Password
  resetPassword: {
    validate: async (data) => {
      const errors = {};

      if (!data.token?.trim()) {
        errors.token = "Le token est requis";
      }
      if (!data.password) {
        errors.password = "Le mot de passe est requis";
      } else if (!validatePassword(data.password)) {
        errors.password = "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre";
      }
      if (data.password !== data.password_confirmation) {
        errors.password_confirmation = "Les mots de passe ne correspondent pas";
      }

      return {
        isValid: Object.keys(errors).length === 0,
        errors
      };
    }
  }
};
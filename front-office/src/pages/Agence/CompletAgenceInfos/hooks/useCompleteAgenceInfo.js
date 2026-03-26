import { useState } from 'react';
import { agenceApi } from '../../../../api/Agence/agence.api';

export const useCompleteAgenceInfo = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [stepLoading, setStepLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    nom_commercial: '',
    raison_sociale: '',
    siret_ou_license: '',
    type_agence: '',
    nombre_employes: '',
    adresse_siege: '',
    ville: '',
    code_postal: '',
    pays: 'Maroc',
    telephone: '',
    email_commercial: '',
    site_web: '',
    description: ''
  });

  const [logoPreview, setLogoPreview] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [errors, setErrors] = useState({});

  const typeAgenceOptions = [
    { value: 'tour_operator', label: 'Tour Opérateur' },
    { value: 'agence_detaillant', label: 'Agence Détaillant' },
    { value: 'OTA', label: 'OTA (Online Travel Agency)' },
    { value: 'DMC', label: 'DMC (Destination Management Company)' }
  ];

  const documentTypeOptions = [
    { value: 'licence', label: 'Licence d\'exploitation' },
    { value: 'assurance', label: 'Assurance professionnelle' },
    { value: 'kbis', label: 'KBIS / Registre de commerce' },
    { value: 'fiscal', label: 'Document fiscal' },
    { value: 'contrat', label: 'Contrat' },
    { value: 'autre', label: 'Autre' }
  ];

  const steps = ['Informations générales', 'Localisation', 'Contact', 'Documents', 'Confirmation'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Nettoyer l'erreur backend pour ce champ quand l'utilisateur modifie
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleLogoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result);
      reader.readAsDataURL(file);
      // Nettoyer l'erreur logo backend
      if (errors.logo) {
        setErrors(prev => ({ ...prev, logo: '' }));
      }
    }
  };

  const addDocument = (document) => {
    setDocuments(prev => [...prev, document]);
    // Nettoyer les erreurs documents backend
    if (errors.documents) {
      setErrors(prev => ({ ...prev, documents: '' }));
    }
    // Nettoyer les erreurs spécifiques aux documents
    Object.keys(errors).forEach(key => {
      if (key.startsWith('documents')) {
        setErrors(prev => ({ ...prev, [key]: '' }));
      }
    });
  };

  const removeDocument = (index) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  // Validation backend pour chaque étape
  const validateStepWithBackend = async (step) => {
    setStepLoading(true);
    
    try {
      const validationData = new FormData();
      
      // Ajouter uniquement les données pertinentes pour l'étape
      switch (step) {
        case 0: // Informations générales
          validationData.append('nom_commercial', formData.nom_commercial);
          validationData.append('raison_sociale', formData.raison_sociale);
          validationData.append('siret_ou_license', formData.siret_ou_license);
          validationData.append('type_agence', formData.type_agence);
          validationData.append('nombre_employes', formData.nombre_employes);
          if (logoFile) validationData.append('logo', logoFile);
          break;
          
        case 1: // Localisation
          validationData.append('adresse_siege', formData.adresse_siege);
          validationData.append('ville', formData.ville);
          validationData.append('code_postal', formData.code_postal);
          validationData.append('pays', formData.pays);
          break;
          
        case 2: // Contact
          validationData.append('telephone', formData.telephone);
          validationData.append('email_commercial', formData.email_commercial);
          validationData.append('site_web', formData.site_web);
          validationData.append('description', formData.description);
          break;
          
        case 3: // Documents
          // Pour les documents, on valide qu'il y en a au moins un
          if (documents.length === 0) {
            setErrors(prev => ({ ...prev, documents: 'Au moins un document est requis' }));
            return false;
          }
          // Valider chaque document avec le backend
          documents.forEach((doc, index) => {
            validationData.append(`documents[${index}][type_document]`, doc.type_document);
            validationData.append(`documents[${index}][nom_document]`, doc.nom_document);
            if (doc.date_emission) validationData.append(`documents[${index}][date_emission]`, doc.date_emission);
            if (doc.date_expiration) validationData.append(`documents[${index}][date_expiration]`, doc.date_expiration);
            validationData.append(`documents[${index}][file]`, doc.file);
          });
          break;
      }
      
      // Appel API de validation
      await agenceApi.validateStep(validationData, step);
      
      // Si pas d'erreur, nettoyer les erreurs de l'étape
      clearStepErrors(step);
      return true;
      
    } catch (error) {
      if (error.response?.status === 422) {
        // Traiter les erreurs de validation backend
        processBackendErrors(error.response.data, step);
        return false;
      }
      // Pour d'autres erreurs, on laisse passer mais on log
      console.error('Erreur validation étape:', error);
      return true;
    } finally {
      setStepLoading(false);
    }
  };

  // Nettoyer les erreurs d'une étape spécifique
  const clearStepErrors = (step) => {
    const stepFields = {
      0: ['nom_commercial', 'raison_sociale', 'siret_ou_license', 'type_agence', 'nombre_employes', 'logo'],
      1: ['adresse_siege', 'ville', 'code_postal', 'pays'],
      2: ['telephone', 'email_commercial', 'site_web', 'description'],
      3: ['documents']
    };
    
    const fieldsToClear = stepFields[step] || [];
    const newErrors = { ...errors };
    
    fieldsToClear.forEach(field => {
      delete newErrors[field];
    });
    
    // Nettoyer aussi les erreurs de documents.* pour l'étape 3
    if (step === 3) {
      Object.keys(newErrors).forEach(key => {
        if (key.startsWith('documents')) {
          delete newErrors[key];
        }
      });
    }
    
    setErrors(newErrors);
  };

  const handleNext = async () => {
    // Valider l'étape actuelle avec le backend
    const isValid = await validateStepWithBackend(currentStep);
    
    if (isValid) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    }
    // Si pas valide, les erreurs backend sont déjà affichées
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  // Traitement des erreurs backend de Laravel
  const processBackendErrors = (errorResponse, step) => {
    const newErrors = {};
    
    if (errorResponse.errors) {
      // Format des erreurs Laravel
      Object.keys(errorResponse.errors).forEach(field => {
        // Prendre le premier message d'erreur pour chaque champ
        newErrors[field] = errorResponse.errors[field][0];
      });
    }
    
    // Garder les erreurs des autres étapes, mettre à jour seulement l'étape actuelle
    const updatedErrors = { ...errors };
    
    // Nettoyer les anciennes erreurs de l'étape actuelle
    const stepFields = {
      0: ['nom_commercial', 'raison_sociale', 'siret_ou_license', 'type_agence', 'nombre_employes', 'logo'],
      1: ['adresse_siege', 'ville', 'code_postal', 'pays'],
      2: ['telephone', 'email_commercial', 'site_web', 'description'],
      3: ['documents']
    };
    
    const currentStepFields = stepFields[step] || [];
    currentStepFields.forEach(field => {
      delete updatedErrors[field];
    });
    
    // Ajouter les nouvelles erreurs
    Object.assign(updatedErrors, newErrors);
    
    setErrors(updatedErrors);
  };

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const submitData = new FormData();
      
      // Ajouter les données du formulaire
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== '') {
          submitData.append(key, formData[key]);
        }
      });
      
      // Ajouter le logo
      if (logoFile) {
        submitData.append('logo', logoFile);
      }
      
      // Ajouter les documents
      documents.forEach((doc, index) => {
        submitData.append(`documents[${index}][type_document]`, doc.type_document);
        submitData.append(`documents[${index}][nom_document]`, doc.nom_document);
        if (doc.date_emission) submitData.append(`documents[${index}][date_emission]`, doc.date_emission);
        if (doc.date_expiration) submitData.append(`documents[${index}][date_expiration]`, doc.date_expiration);
        submitData.append(`documents[${index}][file]`, doc.file);
      });

      await agenceApi.completeInfo(submitData);
      setSuccess(true);
      
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
      
      if (error.response?.status === 422) {
        // Erreur de validation Laravel
        processBackendErrors(error.response.data, currentStep);
      } else if (error.response?.status === 400) {
        // Erreur métier (ex: agence déjà existante)
        setErrors({ submit: error.response.data.message || 'Erreur lors de la soumission' });
      } else if (error.response?.data?.message) {
        // Autre erreur avec message
        setErrors({ submit: error.response.data.message });
      } else {
        // Erreur réseau ou serveur
        setErrors({ submit: 'Une erreur est survenue lors de la connexion au serveur. Veuillez réessayer.' });
      }
    } finally {
      setLoading(false);
    }
  };

  // Fonction utilitaire pour récupérer l'erreur d'un champ
  const getFieldError = (fieldName) => {
    return errors[fieldName];
  };

  // Vérifier si un champ a une erreur backend
  const hasError = (fieldName) => {
    return !!errors[fieldName];
  };

  // Vérifier s'il y a des erreurs backend pour l'étape actuelle
  const hasStepErrors = () => {
    const stepErrorFields = {
      0: ['nom_commercial', 'raison_sociale', 'siret_ou_license', 'type_agence', 'nombre_employes', 'logo'],
      1: ['adresse_siege', 'ville', 'code_postal', 'pays'],
      2: ['telephone', 'email_commercial', 'site_web', 'description'],
      3: ['documents']
    };

    const currentStepFields = stepErrorFields[currentStep] || [];
    return currentStepFields.some(field => errors[field]) || 
           (currentStep === 3 && Object.keys(errors).some(field => field.startsWith('documents')));
  };

  return {
    // State
    currentStep,
    loading,
    stepLoading,
    success,
    formData,
    logoPreview,
    logoFile,
    documents,
    errors, // Erreurs backend
    
    // Options
    typeAgenceOptions,
    documentTypeOptions,
    steps,
    
    // Handlers
    handleChange,
    handleLogoSelect,
    addDocument,
    removeDocument,
    handleNext,
    handlePrevious,
    handleSubmit,
    validateStepWithBackend,
    
    // Utilitaires
    getFieldError,
    hasError,
    hasStepErrors,
    
    // Actions
    setCurrentStep,
    setFormData
  };
};
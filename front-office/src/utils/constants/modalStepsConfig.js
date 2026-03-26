export const MODAL_STEPS_CONFIG = [
    {
      id: 'juridique',
      title: 'Informations Juridiques',
      icon: '📋',
      description: 'Vos informations légales pour la facturation',
      fields: [
        { 
          key: 'raison_sociale', 
          label: 'Raison sociale', 
          type: 'text', 
          required: true,
          placeholder: 'Ex: SARL Hotel Marrakech' 
        },
        { 
          key: 'registre_commerce', 
          label: 'Registre de commerce', 
          type: 'text', 
          required: true,
          placeholder: 'Ex: 12345/Casablanca' 
        },
        { 
          key: 'identifiant_fiscal', 
          label: 'Identifiant fiscal', 
          type: 'text', 
          required: false,
          placeholder: 'Ex: IF123456789' 
        },
        { 
          key: 'numero_tva', 
          label: 'Numéro TVA', 
          type: 'text', 
          required: false,
          placeholder: 'Ex: TVA123456789' 
        }
      ],
      validate: (data) => data.raison_sociale && data.registre_commerce
    },
    {
      id: 'localisation',
      title: 'Localisation',
      icon: '📍',
      description: 'Position précise sur la carte',
      fields: [
        { 
          key: 'latitude', 
          label: 'Latitude', 
          type: 'number', 
          required: true, 
          step: '0.00000001',
          placeholder: 'Ex: 31.629472' 
        },
        { 
          key: 'longitude', 
          label: 'Longitude', 
          type: 'number', 
          required: true, 
          step: '0.00000001',
          placeholder: 'Ex: -7.981084' 
        }
      ],
      validate: (data) => data.latitude && data.longitude
    },
    {
      id: 'caracteristiques',
      title: 'Caractéristiques',
      icon: '🏨',
      description: 'Détails de votre établissement',
      fields: [
        { 
          key: 'categorie', 
          label: 'Catégorie', 
          type: 'select', 
          required: true,
          options: [
            { value: '', label: 'Sélectionner...' },
            { value: 'economique', label: 'Économique' },
            { value: 'standard', label: 'Standard' },
            { value: 'superieur', label: 'Supérieur' },
            { value: 'luxe', label: 'Luxe' }
          ]
        },
        { 
          key: 'nombre_chambres_total', 
          label: 'Nombre de chambres', 
          type: 'number', 
          required: true, 
          min: 1,
          placeholder: 'Ex: 50' 
        },
        { 
          key: 'nombre_etages', 
          label: "Nombre d'étages", 
          type: 'number', 
          required: false, 
          min: 1,
          placeholder: 'Ex: 3' 
        },
        { 
          key: 'annee_construction', 
          label: 'Année de construction', 
          type: 'number', 
          required: false, 
          min: 1900,
          max: new Date().getFullYear(),
          placeholder: 'Ex: 2020' 
        }
      ],
      validate: (data) => data.categorie && data.nombre_chambres_total
    },
    {
      id: 'coordonnees',
      title: 'Coordonnées Pro',
      icon: '🌐',
      description: 'Vos contacts professionnels',
      fields: [
        { 
          key: 'site_web', 
          label: 'Site web', 
          type: 'url', 
          required: false, 
          placeholder: 'https://www.votre-hotel.com' 
        },
        { 
          key: 'fax', 
          label: 'Fax', 
          type: 'tel', 
          required: false,
          placeholder: 'Ex: +212524378901' 
        }
      ],
      validate: () => true
    },
    {
      id: 'politiques',
      title: 'Politiques',
      icon: '📝',
      description: 'Règles de votre établissement',
      fields: [
        { 
          key: 'animaux_acceptes', 
          label: 'Animaux acceptés', 
          type: 'checkbox', 
          required: false 
        },
        { 
          key: 'frais_animaux', 
          label: 'Frais animaux (MAD)', 
          type: 'number', 
          required: false,
          condition: 'animaux_acceptes',
          placeholder: 'Ex: 50',
          min: 0
        }
      ],
      validate: () => true
    },
    // AJOUTER cette étape APRÈS l'étape 'politiques' dans le tableau steps
    {
    id: 'conditions',
    title: 'Conditions Générales',
    icon: '📄',
    description: 'Informations complémentaires pour vos clients',
    fields: [
        { 
        key: 'conditions_generales', 
        label: 'Conditions générales complémentaires', 
        type: 'textarea', 
        required: false,
        placeholder: `Exemples d'informations à ajouter :
    • Horaires du restaurant et du petit-déjeuner
    • Règles pour les groupes et événements
    • Conditions spéciales pour les fêtes
    • Services supplémentaires (navette, spa, etc.)
    • Règles de stationnement
    • Conditions pour les enfants
    • Informations sur les chambres communicantes
    • Politique en cas de dégradation...` 
        }
    ],
    validate: () => true
    },

    // AJOUTER cette étape APRÈS l'étape 'conditions'
    {
    id: 'paiement',
    title: 'Modalités de Paiement',
    icon: '💳',
    description: 'Moyens de paiement acceptés par votre établissement',
    fields: [
        { 
        key: 'modalites_paiement', 
        label: 'Moyens de paiement acceptés', 
        type: 'payment-methods', 
        required: false,
        options: [
            { value: 'carte_credit', label: 'Carte de crédit' },
            { value: 'carte_debit', label: 'Carte de débit' },
            { value: 'especes', label: 'Espèces' },
            { value: 'cheque', label: 'Chèque' },
            { value: 'virement', label: 'Virement bancaire' },
            { value: 'paypal', label: 'PayPal' },
            { value: 'autres', label: 'Autres moyens' }
        ]
        },
        { 
        key: 'delai_paiement_hotel', 
        label: 'Délai de paiement (jours)', 
        type: 'number', 
        required: false,
        min: 1,
        max: 30,
        placeholder: 'Ex: 14 jours après fin de mois'
        }
    ],
    validate: () => true
    }
];
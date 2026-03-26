import { Star, MapPin, Phone, Mail, Clock, Building, Globe, FileText, CreditCard, Map, Users, Calendar, PawPrint, Wallet } from 'lucide-react';

export const GENERAL_FIELDS = [
    {
        key: 'nom',
        label: 'Nom de l\'hôtel',
        type: 'text',
        span: 'md:col-span-1'
    },
    {
        key: 'etoiles',
        label: 'Classification',
        type: 'select',
        span: 'md:col-span-1',
        iconComponent: Star,
        iconClass: "w-4 h-4 mr-1 text-yellow-500 fill-current",
        options: [1, 2, 3, 4, 5].map(e => ({ value: e, label: `${e} étoile${e > 1 ? "s" : ""}` }))
    },
    {
        key: 'description',
        label: 'Description',
        type: 'textarea',
        span: 'md:col-span-2',
        rows: 4
    },
    {
        key: 'adresse',
        label: 'Adresse',
        type: 'text',
        span: 'md:col-span-2',
        iconComponent: MapPin,
        iconClass: "w-4 h-4 mr-1 text-red-500"
    },
    {
        key: 'ville',
        label: 'Ville',
        type: 'text',
        span: 'md:col-span-1'
    },
    {
        key: 'pays',
        label: 'Pays',
        type: 'text',
        span: 'md:col-span-1'
    },
    {
        key: 'telephone',
        label: 'Téléphone',
        type: 'tel',
        span: 'md:col-span-1',
        iconComponent: Phone,
        iconClass: "w-4 h-4 mr-1 text-green-500"
    },
    {
        key: 'email',
        label: 'Email',
        type: 'email',
        span: 'md:col-span-1',
        iconComponent: Mail,
        iconClass: "w-4 h-4 mr-1 text-indigo-500"
    },

];

export const ADDITIONAL_FIELDS = [
    // INFORMATIONS JURIDIQUES
    {
        key: 'raison_sociale',
        label: 'Raison sociale',
        type: 'text',
        span: 'md:col-span-2',
        iconComponent: Building,
        iconClass: "w-4 h-4 mr-1 text-purple-500",
        category: 'juridique'
    },
    {
        key: 'registre_commerce',
        label: 'Registre de commerce',
        type: 'text',
        span: 'md:col-span-1',
        iconComponent: FileText,
        iconClass: "w-4 h-4 mr-1 text-blue-500",
        category: 'juridique'
    },
    {
        key: 'identifiant_fiscal',
        label: 'Identifiant fiscal',
        type: 'text',
        span: 'md:col-span-1',
        iconComponent: CreditCard,
        iconClass: "w-4 h-4 mr-1 text-green-500",
        category: 'juridique'
    },
    {
        key: 'numero_tva',
        label: 'Numéro TVA',
        type: 'text',
        span: 'md:col-span-1',
        iconComponent: FileText,
        iconClass: "w-4 h-4 mr-1 text-orange-500",
        category: 'juridique'
    },

    // COORDONNÉES PROFESSIONNELLES
    {
        key: 'site_web',
        label: 'Site web',
        type: 'url',
        span: 'md:col-span-1',
        iconComponent: Globe,
        iconClass: "w-4 h-4 mr-1 text-indigo-500",
        category: 'coordonnees',
        placeholder: 'https://www.votre-hotel.com'
    },
    {
        key: 'fax',
        label: 'Fax',
        type: 'tel',
        span: 'md:col-span-1',
        iconComponent: FileText,
        iconClass: "w-4 h-4 mr-1 text-gray-500",
        category: 'coordonnees'
    },

    // GÉOLOCALISATION
    {
        key: 'latitude',
        label: 'Latitude',
        type: 'number',
        span: 'md:col-span-1',
        iconComponent: Map,
        iconClass: "w-4 h-4 mr-1 text-red-500",
        category: 'geolocalisation',
        step: '0.00000001',
        placeholder: '31.629472'
    },
    {
        key: 'longitude',
        label: 'Longitude',
        type: 'number',
        span: 'md:col-span-1',
        iconComponent: Map,
        iconClass: "w-4 h-4 mr-1 text-red-500",
        category: 'geolocalisation',
        step: '0.00000001',
        placeholder: '-7.981084'
    },

    // CARACTÉRISTIQUES
    {
        key: 'categorie',
        label: 'Catégorie',
        type: 'select',
        span: 'md:col-span-1',
        iconComponent: Building,
        iconClass: "w-4 h-4 mr-1 text-yellow-500",
        category: 'caracteristiques',
        options: [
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
        span: 'md:col-span-1',
        iconComponent: Users,
        iconClass: "w-4 h-4 mr-1 text-blue-500",
        category: 'caracteristiques',
        min: 1
    },
    {
        key: 'nombre_etages',
        label: 'Nombre d\'étages',
        type: 'number',
        span: 'md:col-span-1',
        iconComponent: Building,
        iconClass: "w-4 h-4 mr-1 text-gray-500",
        category: 'caracteristiques',
        min: 1
    },
    {
        key: 'annee_construction',
        label: 'Année de construction',
        type: 'number',
        span: 'md:col-span-1',
        iconComponent: Calendar,
        iconClass: "w-4 h-4 mr-1 text-green-500",
        category: 'caracteristiques',
        min: 1900,
        max: new Date().getFullYear()
    },

    // POLITIQUES
    {
        key: 'check_in_time',
        label: 'Check-in',
        type: 'time',
        span: 'md:col-span-1',
        iconComponent: Clock,
        iconClass: "w-4 h-4 mr-1 text-blue-500",
        category: 'politiques'
    },
    {
        key: 'check_out_time',
        label: 'Check-out',
        type: 'time',
        span: 'md:col-span-1',
        iconComponent: Clock,
        iconClass: "w-4 h-4 mr-1 text-blue-500",
        category: 'politiques'
    },
    {
        key: 'animaux_acceptes',
        label: 'Animaux acceptés',
        type: 'checkbox',
        span: 'md:col-span-1',
        iconComponent: PawPrint,
        iconClass: "w-4 h-4 mr-1 text-orange-500",
        category: 'politiques'
    },
    {
        key: 'frais_animaux',
        label: 'Frais animaux (MAD)',
        type: 'number',
        span: 'md:col-span-1',
        iconComponent: CreditCard,
        iconClass: "w-4 h-4 mr-1 text-orange-500",
        category: 'politiques',
        min: 0,
        step: '0.01',
        condition: 'animaux_acceptes' // Afficher seulement si animaux acceptés
    },
    // CONDITIONS GÉNÉRALES
    {
        key: 'conditions_generales',
        label: 'Conditions générales',
        type: 'textarea',
        span: 'md:col-span-2',
        iconComponent: FileText,
        iconClass: "w-4 h-4 mr-1 text-blue-600",
        category: 'conditions',
        placeholder: `Exemples d'informations à ajouter :
        • Horaires du restaurant et petit-déjeuner
        • Règles pour les groupes et événements
        • Conditions spéciales pour les fêtes
        • Services supplémentaires (navette, spa, etc.)
        • Règles de stationnement
        • Conditions pour les enfants
        • Informations sur les chambres communicantes
        • Politique en cas de dégradation...`
    },

    // CONFIGURATION PAIEMENT
    {
        key: 'delai_paiement_hotel',
        label: 'Délai paiement (jours)',
        type: 'number',
        span: 'md:col-span-1',
        iconComponent: Calendar,
        iconClass: "w-4 h-4 mr-1 text-purple-500",
        category: 'paiement',
        min: 1,
        max: 30
    },
    {
        key: 'modalites_paiement',
        label: 'Modalités de paiement',
        type: 'payment-methods',
        span: 'md:col-span-2',
        iconComponent: Wallet,
        iconClass: "w-4 h-4 mr-1 text-indigo-500",
        category: 'paiement',
        options: [
            { value: 'carte_credit', label: 'Carte de crédit' },
            { value: 'carte_debit', label: 'Carte de débit' },
            { value: 'especes', label: 'Espèces' },
            { value: 'cheque', label: 'Chèque' },
            { value: 'virement', label: 'Virement bancaire' },
            { value: 'paypal', label: 'PayPal' },
            { value: 'autres', label: 'Autres moyens' }
        ]
    }
];

export const FIELD_CATEGORIES = {
    juridique: { title: 'Informations Juridiques', color: 'purple' },
    coordonnees: { title: 'Coordonnées Professionnelles', color: 'blue' },
    geolocalisation: { title: 'Géolocalisation', color: 'red' },
    caracteristiques: { title: 'Caractéristiques', color: 'green' },
    politiques: { title: 'Politiques', color: 'orange' },
    conditions: { title: 'Conditions Générales', color: 'blue' },
    paiement: { title: 'Configuration Paiement', color: 'indigo' }
};
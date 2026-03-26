import { X, CheckCircle } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import ReservationDetailsSection from './ReservationDetailsSection';
import ClientInformationSection from './ClientInformationSection';
import PaymentInformationSection from './PaymentInformationSection';

/**
 * 📝 Modal de Création de Réservation - Refactorisé
 * Séparé en 3 sections distinctes pour meilleure maintenabilité
 */
const ReservationModal = ({ 
  isOpen,
  onClose,
  reservationData,
  availableRooms = [],
  onSubmit,
  searchClientsQuery,
  isSubmitting = false
}) => {
  // ==================== ÉTATS ====================
  const [formData, setFormData] = useState({
    // Infos client
    client_id: '',
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    CNI: '',
    date_naissance: '',
    ville: '',
    pays: '',
    adresse: '',
    
    // Détails réservation
    date_arrivee: '',
    date_depart: '',
    chambre_id: '',
    nombre_adultes: 1,
    nombre_enfants: 0,
    pension: 'Aucun',
    
    // Paiement
    remise: 0,
    etat_paiement: 'Non payé',
    methode_paiement: '',
    notes: ''
  });

  const [pricing, setPricing] = useState({
    prix_chambre: 0,
    total_ht: 0,
    tva: 0,
    taxe_sejour: 0,
    total_ttc: 0
  });

  const [errors, setErrors] = useState({});
  const [clientType, setClientType] = useState('new');
  const [searchTerm, setSearchTerm] = useState('');
  const [clientsResults, setClientsResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedExistingClient, setSelectedExistingClient] = useState(null);

  // ==================== EFFECTS ====================

    /**
   * Formater date pour input
   */
  const formatDateForInput = useCallback((date) => {
    if (!date) return '';
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
  }, []);
const updatePricingFromRoom = useCallback((selectedRoom, remise = 0) => {
  if (!selectedRoom || !selectedRoom.prix) {
    setPricing({ prix_chambre: 0, total_ht: 0, tva: 0, taxe_sejour: 0, total_ttc: 0 });
    return;
  }

  const { prix } = selectedRoom;
  const currentRemise = parseFloat(remise) || 0;

  // On applique la remise sur le total_ttc envoyé par le backend
  setPricing({
    prix_chambre: prix.base_ht,
    total_ht: prix.base_ht - currentRemise,
    tva: prix.tva,
    taxe_sejour: prix.taxe_sejour,
    total_ttc: prix.total_ttc - currentRemise
  });
}, []);


  /**
   * Initialiser avec les données de réservation
   */
useEffect(() => {
  if (reservationData && isOpen && availableRooms.length > 0) {
    const selectedRoom = availableRooms[0];
    
    setFormData(prev => ({
      ...prev,
      date_arrivee: formatDateForInput(reservationData.checkIn),
      date_depart: formatDateForInput(reservationData.checkOut),
      chambre_id:''
    }));

    // ✅ Utilise les prix dynamiques du backend
    updatePricingFromRoom(selectedRoom, 0);
  }
}, [reservationData, availableRooms, isOpen, updatePricingFromRoom, formatDateForInput]);

  /**
   * Rechercher les clients avec debounce
   */
  useEffect(() => {
    if (clientType !== 'existing' || searchTerm.length < 2) {
      setClientsResults([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await searchClientsQuery(searchTerm);
        setClientsResults(results || []);
      } catch (error) {
        console.error('Erreur recherche clients:', error);
        setClientsResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, clientType, searchClientsQuery]);

  // ==================== HANDLERS ====================




  /**
   * Gérer changement input
   */
const handleInputChange = useCallback((e) => {
  const { name, value } = e.target;
  
  setFormData(prev => {
    const newData = { ...prev, [name]: value };
    
    // Si on change la chambre ou la remise, on met à jour le prix
    if (name === 'chambre_id' || name === 'remise') {
      const roomId = name === 'chambre_id' ? parseInt(value) : parseInt(prev.chambre_id);
      const currentRemise = name === 'remise' ? value : prev.remise;
      
      const selectedRoom = availableRooms.find(r => r.id === roomId);
      if (selectedRoom) {
        updatePricingFromRoom(selectedRoom, currentRemise);
      }
    }
    
    return newData;
  });

  if (errors[name]) {
    setErrors(prev => ({ ...prev, [name]: null }));
  }
}, [availableRooms, updatePricingFromRoom, errors]);

  /**
   * Sélectionner un client existant
   */
  const handleSelectClient = useCallback((client) => {
    setSelectedExistingClient(client);
    setFormData(prev => ({
      ...prev,
      client_id: client.id,
      nom: client.nom,
      prenom: client.prenom,
      email: client.email,
      telephone: client.telephone,
      CNI: client.CNI || '',                          
      date_naissance: client.date_naissance || '',    
      ville: client.ville || '',                      
      pays: client.pays || '',                        
      adresse: client.adresse || '',  
    }));
    setSearchTerm('');
  }, []);

  /**
   * Changer le type de client
   */
  const handleClientTypeChange = useCallback((type) => {
    setClientType(type);
    setSelectedExistingClient(null);
    setSearchTerm('');
    setClientsResults([]);
    
    if (type === 'new') {
      setFormData(prev => ({
        ...prev,
        client_id: '',
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        CNI: '',                   
        date_naissance: '',        
        ville: '',                 
        pays: '',                  
        adresse: '',   
      }));
    }
  }, []);

  /**
   * Valider le formulaire
   */
  const validate = useCallback(() => {
    const newErrors = {};
    
    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (!formData.prenom.trim()) newErrors.prenom = 'Le prénom est requis';
    if (!formData.email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    if (!formData.telephone.trim()) newErrors.telephone = 'Le téléphone est requis';
    if (!formData.chambre_id) newErrors.chambre_id = 'Veuillez sélectionner une chambre';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  /**
   * Soumettre le formulaire
   */
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    const reservationPayload = {
      // Client - À LA RACINE pour la validation Laravel
      client_id: formData.client_id || undefined,
      nom: formData.nom,
      prenom: formData.prenom,
      email: formData.email,
      telephone: formData.telephone,
      CNI: formData.CNI || undefined,
      date_naissance: formData.date_naissance || undefined,
      ville: formData.ville || undefined,
      pays: formData.pays || undefined,
      adresse: formData.adresse || undefined,
      
      // Client - AUSSI dans un objet pour le service (si pas d'ID)
      ...(!formData.client_id && {
        client: {
          nom: formData.nom,
          prenom: formData.prenom,
          email: formData.email,
          telephone: formData.telephone,
          CNI: formData.CNI || undefined,
          date_naissance: formData.date_naissance || undefined,
          ville: formData.ville || undefined,
          pays: formData.pays || undefined,
          adresse: formData.adresse || undefined,
        }
      }),
      
      // Réservation
      chambre_id: parseInt(formData.chambre_id),
      date_arrivee: formData.date_arrivee,
      date_depart: formData.date_depart,
      nombre_adultes: parseInt(formData.nombre_adultes),
      nombre_enfants: parseInt(formData.nombre_enfants),
      pension: formData.pension,
      
      // Paiement
      remise: parseFloat(formData.remise) || 0,
      etat_paiement: formData.etat_paiement,
      methode_paiement: formData.methode_paiement || undefined,
      
      // Optionnel
      notes: formData.notes || undefined,
      services: []
    };
    await onSubmit(reservationPayload);
  }, [formData, validate, onSubmit]);

  // ==================== RENDER CONDITIONS ====================
  if (!isOpen) return null;

  // ==================== RENDER ====================
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-xl md:rounded-2xl  max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        
        {/* ==================== HEADER ==================== */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 md:p-4 flex items-center justify-between">
          <div className="flex-1">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-1">
              Nouvelle Réservation
            </h2>
            <p className="text-white/90 text-sm md:text-base">
              {reservationData?.checkIn && formatDateForInput(reservationData.checkIn)} → {reservationData?.checkOut && formatDateForInput(reservationData.checkOut)} ({reservationData?.nights} nuit{reservationData?.nights > 1 ? 's' : ''})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-xl transition-colors ml-4"
            aria-label="Fermer"
          >
            <X className="h-5 w-5 md:h-6 md:w-6 text-white" />
          </button>
        </div>

        {/* ==================== BODY ==================== */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-1 gap-4 md:gap-6">
              
              {/* ==================== COLONNE GAUCHE ==================== */}
              <div className="space-y-4 md:space-y-6">
                {/* Section Détails Réservation */}
                <ReservationDetailsSection
                  formData={formData}
                  errors={errors}
                  availableRooms={availableRooms}
                  onInputChange={handleInputChange}
                />

                {/* Section Informations Client */}
                <ClientInformationSection
                  clientType={clientType}
                  formData={formData}
                  errors={errors}
                  searchTerm={searchTerm}
                  isSearching={isSearching}
                  clientsResults={clientsResults}
                  selectedExistingClient={selectedExistingClient}
                  onClientTypeChange={handleClientTypeChange}
                  onInputChange={handleInputChange}
                  onSearchTermChange={setSearchTerm}
                  onSelectClient={handleSelectClient}
                />
              </div>

              {/* ==================== COLONNE DROITE ==================== */}
              {/* Section Informations de Paiement */}
              <PaymentInformationSection
                pricing={pricing}
                formData={formData}
                onInputChange={handleInputChange}
              />
            </div>
          </form>
        </div>

        {/* ==================== FOOTER ==================== */}
        <div className="border-t border-gray-200 p-4 md:p-6 bg-gray-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 md:px-8 py-2 md:py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-bold transition-all text-sm md:text-base"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            // ✅ Désactive le bouton si aucune chambre n'est sélectionnée ou si en cours d'envoi
            disabled={isSubmitting || !formData.chambre_id}
            className={`px-4 md:px-8 py-2 md:py-3 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 text-sm md:text-base
              ${isSubmitting || !formData.chambre_id 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-xl'
              } text-white`}
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                <span>Création...</span>
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4" />
                <span>Créer la réservation</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

ReservationModal.displayName = 'ReservationModal';

export default ReservationModal;
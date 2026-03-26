// components/CreateReservationModal.jsx

import { X, User, Mail, Phone, Users, Calendar, Clock, AlertCircle ,Search} from "lucide-react";
import { useState, useEffect } from "react";

const CreateReservationModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  service, 
  selectedSlot,
  activeReservations = [],
  loading 
}) => {
  // ✅ État pour le type de client
  const [clientType, setClientType] = useState('guest'); // 'guest' ou 'walk_in'
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [formData, setFormData] = useState({
    // Pour les clients résidents
    reservation_id: '',
    
    // Pour les clients walk-in
    client_name: '',
    client_email: '',
    client_phone: '',
    
    // Commun
    quantity: 1,
    special_requests: '',
    notes: '',
  });

  const [errors, setErrors] = useState({});

  // Réinitialiser le formulaire quand le modal s'ouvre
  useEffect(() => {
    if (isOpen) {
      setFormData({
        reservation_id: '',
        client_name: '',
        client_email: '',
        client_phone: '',
        quantity: 1,
        special_requests: '',
        notes: '',
      });
      setClientType('guest');
      setErrors({});
      // Ajout de la réinitialisation ici 👇
      setSearchTerm('');
      setShowDropdown(false);
    }
  }, [isOpen]);

  // FILTRER LES RÉSERVATIONS
  const filteredReservations = activeReservations.filter((res) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      res.client_name?.toLowerCase().includes(searchLower) ||
      res.reference?.toLowerCase().includes(searchLower) ||
      res.room?.toString().toLowerCase().includes(searchLower)
    );
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Effacer l'erreur du champ
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (clientType === 'guest') {
      if (!formData.reservation_id) {
        newErrors.reservation_id = "Veuillez sélectionner une réservation";
      }
    } else {
      if (!formData.client_name.trim()) {
        newErrors.client_name = "Le nom du client est requis";
      }
      // Email optionnel mais doit être valide si fourni
      if (formData.client_email && !/\S+@\S+\.\S+/.test(formData.client_email)) {
        newErrors.client_email = "Email invalide";
      }
    }

    if (!formData.quantity || formData.quantity < 1) {
      newErrors.quantity = "La quantité doit être au moins 1";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    // ✅ Préparer les données selon le type de client
    const payload = {
      service_id: service?.services_id,
      service_date: selectedSlot?.date,
      service_time: selectedSlot?.time_slot?.substring(0, 5), // Format "HH:mm"
      quantity: parseInt(formData.quantity),
      special_requests: formData.special_requests || null,
      notes: formData.notes || null,
    };

    // ✅ Ajouter les champs selon le type
    if (clientType === 'guest') {
      payload.reservation_id = parseInt(formData.reservation_id);
    } else {
      payload.client_name = formData.client_name;
      payload.client_email = formData.client_email || null;
      payload.client_phone = formData.client_phone || null;
    }

    console.log('📤 Payload envoyé:', payload);
    
    onSubmit(payload);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Nouvelle réservation
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {service?.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-all"
          >
            <X className="h-6 w-6 text-gray-600" />
          </button>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Informations de réservation sélectionnée */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-gray-900">
                {selectedSlot?.date && new Date(selectedSlot.date).toLocaleDateString('fr-FR')}
              </span>
              {selectedSlot?.time_slot && (
                <>
                  <Clock className="h-5 w-5 text-blue-600" />
                  <span className="font-medium text-gray-900">
                    {selectedSlot.time_slot.substring(0, 5)}
                  </span>
                </>
              )}
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Prix unitaire: <span className="font-semibold">{selectedSlot?.price || service?.price} MAD</span>
            </p>
          </div>

          {/* ✅ NOUVEAU : Type de client */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Type de client
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setClientType('guest')}
                className={`
                  p-4 border-2 rounded-lg transition-all text-left
                  ${clientType === 'guest'
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                  }
                `}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center
                    ${clientType === 'guest' ? 'border-blue-600' : 'border-gray-400'}`}>
                    {clientType === 'guest' && (
                      <div className="w-2 h-2 rounded-full bg-blue-600" />
                    )}
                  </div>
                  <span className="font-medium text-gray-900">Client résident</span>
                </div>
                <p className="text-xs text-gray-500 ml-6">
                  Client avec une réservation d'hébergement
                </p>
              </button>

              <button
                type="button"
                onClick={() => setClientType('walk_in')}
                className={`
                  p-4 border-2 rounded-lg transition-all text-left
                  ${clientType === 'walk_in'
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                  }
                `}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center
                    ${clientType === 'walk_in' ? 'border-blue-600' : 'border-gray-400'}`}>
                    {clientType === 'walk_in' && (
                      <div className="w-2 h-2 rounded-full bg-blue-600" />
                    )}
                  </div>
                  <span className="font-medium text-gray-900">Client externe</span>
                </div>
                <p className="text-xs text-gray-500 ml-6">
                  Client sans réservation d'hébergement
                </p>
              </button>
            </div>
          </div>

          {/* ✅ CONDITIONNEL : Sélection réservation OU formulaire client */}
          {clientType === 'guest' ? (
            /* CLIENT RÉSIDENT - AVEC RECHERCHE */
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rechercher une réservation <span className="text-red-500">*</span>
              </label>
              
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Nom du client, référence ou N° de chambre..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setShowDropdown(true);
                    // Si l'utilisateur modifie le texte, on annule la sélection précédente
                    if (formData.reservation_id) {
                      setFormData(prev => ({ ...prev, reservation_id: '' }));
                    }
                    if (errors.reservation_id) {
                      setErrors(prev => ({ ...prev, reservation_id: '' }));
                    }
                  }}
                  onFocus={() => setShowDropdown(true)}
                  onBlur={() => {
                    // Petit délai pour permettre au clic sur l'option de s'exécuter
                    setTimeout(() => setShowDropdown(false), 200);
                  }}
                  className={`
                    w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    ${errors.reservation_id ? 'border-red-500' : 'border-gray-300'}
                  `}
                />
              </div>

              {/* Menu déroulant personnalisé */}
              {showDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {filteredReservations.length > 0 ? (
                    filteredReservations.map((res) => (
                      <div
                        key={res.id}
                        // On utilise onMouseDown au lieu de onClick pour qu'il se déclenche avant le onBlur de l'input
                        onMouseDown={() => {
                          setFormData(prev => ({ ...prev, reservation_id: res.id }));
                          setSearchTerm(`${res.reference} - ${res.client_name} (Chambre ${res.room})`);
                          setShowDropdown(false);
                          if (errors.reservation_id) {
                            setErrors(prev => ({ ...prev, reservation_id: '' }));
                          }
                        }}
                        className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-0 transition-colors"
                      >
                        <div className="font-medium text-gray-900">{res.client_name}</div>
                        <div className="text-sm text-gray-500 flex justify-between mt-1">
                          <span>{res.reference}</span>
                          <span className="font-medium text-blue-600">Chambre {res.room}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="px-4 py-4 text-sm text-gray-500 text-center flex flex-col items-center">
                      <AlertCircle className="h-6 w-6 text-gray-400 mb-2" />
                      Aucune réservation trouvée
                    </div>
                  )}
                </div>
              )}

              {errors.reservation_id && (
                <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
                  <AlertCircle className="h-4 w-4 mt-0.5" />
                  {errors.reservation_id}
                </p>
              )}
            </div>
          ) : (
            /* CLIENT WALK-IN */
            <div className="space-y-4">
              {/* Nom */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="inline h-4 w-4 mr-1" />
                  Nom complet <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="client_name"
                  value={formData.client_name}
                  onChange={handleChange}
                  placeholder="Ex: Jean Dupont"
                  className={`
                    w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    ${errors.client_name ? 'border-red-500' : 'border-gray-300'}
                  `}
                  required
                />
                {errors.client_name && (
                  <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
                    <AlertCircle className="h-4 w-4 mt-0.5" />
                    {errors.client_name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="inline h-4 w-4 mr-1" />
                  Email (optionnel)
                </label>
                <input
                  type="email"
                  name="client_email"
                  value={formData.client_email}
                  onChange={handleChange}
                  placeholder="exemple@email.com"
                  className={`
                    w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    ${errors.client_email ? 'border-red-500' : 'border-gray-300'}
                  `}
                />
                {errors.client_email && (
                  <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
                    <AlertCircle className="h-4 w-4 mt-0.5" />
                    {errors.client_email}
                  </p>
                )}
              </div>

              {/* Téléphone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="inline h-4 w-4 mr-1" />
                  Téléphone (optionnel)
                </label>
                <input
                  type="tel"
                  name="client_phone"
                  value={formData.client_phone}
                  onChange={handleChange}
                  placeholder="+212 600 000 000"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Quantité */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Users className="inline h-4 w-4 mr-1" />
              Nombre de personnes
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              max={service?.max_quantity || 10}
              className={`
                w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${errors.quantity ? 'border-red-500' : 'border-gray-300'}
              `}
            />
            {errors.quantity && (
              <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
                <AlertCircle className="h-4 w-4 mt-0.5" />
                {errors.quantity}
              </p>
            )}
            <p className="mt-1.5 text-sm text-gray-500">
              Prix total: <span className="font-semibold">
                {((selectedSlot?.price || service?.price || 0) * formData.quantity).toFixed(2)} MAD
              </span>
            </p>
          </div>

          {/* Demandes spéciales */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Demandes spéciales
            </label>
            <textarea
              name="special_requests"
              value={formData.special_requests}
              onChange={handleChange}
              rows="3"
              placeholder="Allergies, préférences particulières..."
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Notes internes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes internes (optionnel)
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="2"
              placeholder="Notes pour l'équipe..."
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              {loading ? 'Création...' : 'Créer la réservation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateReservationModal;
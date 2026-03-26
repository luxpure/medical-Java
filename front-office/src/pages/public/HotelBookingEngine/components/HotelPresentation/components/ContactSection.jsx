import { memo, useState, useCallback } from 'react';
import { 
  Mail, Phone, MapPin, Send, User, MessageSquare, 
  CheckCircle2, Loader, AlertCircle, Clock, ClosedCaption,
  Building, Calendar
} from 'lucide-react';
import { ContactHotelAPI } from '../../../../../../api/public/contactHotel.api';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
// =====================================================
// 📄 COMPOSANT PRINCIPAL - ContactSection
// =====================================================

const ContactSection = memo(({ hotelData }) => {
  const hotel = hotelData?.hotel;
  const contact = hotel?.contact;
  const localisation = hotel?.localisation;
  const politiques = hotel?.politiques;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'information',
    sujet:'',
    message: '',
    checkIn: '',
    checkOut: '',
    guests: 1
  });

  const [formState, setFormState] = useState({
    loading: false,
    success: false,
    error: null
  });

  const { executeRecaptcha } = useGoogleReCaptcha();

  // ✅ HANDLER OPTIMISÉ AVEC USECALLBACK
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Reset error si l'utilisateur modifie
    if (formState.error) {
      setFormState(prev => ({ ...prev, error: null }));
    }
  }, [formState.error]);

  // ✅ VALIDATION DU FORMULAIRE
  const validateForm = useCallback(() => {
    if (!formData.name.trim()) return 'Le nom est requis';
    if (!formData.email.trim()) return 'L\'email est requis';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      return 'Email invalide';
    }
    if (!formData.message.trim()) return 'Le message est requis';
    return null;
  }, [formData]);

    // ✅ SOUMISSION DU FORMULAIRE MISE À JOUR
    const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    // ✅ Validation du formulaire
    const validationError = validateForm();
    if (validationError) {
        setFormState({ loading: false, success: false, error: validationError });
        return;
    }

    if (!executeRecaptcha) {
        setFormState({ loading: false, success: false, error: "Système de sécurité non disponible." });
        return;
    }

    setFormState({ loading: true, success: false, error: null });

    try {
        // ✅ Générer le token reCAPTCHA
        const token = await executeRecaptcha('contact_form');

        // ✅ Envoyer les données
        await ContactHotelAPI.sendMessage({
        ...formData,
        hotel_id: hotel?.id,
        recaptcha_token: token // ✅ Nom cohérent
        });

        // ✅ Succès
        setFormState({ loading: false, success: true, error: null });
        
        // ✅ Reset du formulaire après 3 secondes
        setTimeout(() => {
        setFormData({
            name: '',
            email: '',
            phone: '',
            subject: 'information',
            sujet: '',
            message: '',
            checkIn: '',
            checkOut: '',
            guests: 1
        });
        setFormState({ loading: false, success: false, error: null });
        }, 3000);

    } catch (err) {
        console.error('Erreur submission:', err);
        const errorMessage = err?.message || 
                            err?.errors?.recaptcha_token?.[0] || 
                            "Une erreur est survenue lors de l'envoi.";
        setFormState({ loading: false, success: false, error: errorMessage });
    }
    }, [formData, hotel, executeRecaptcha, validateForm]);

  return (
    <section id='contact-section' className="relative bg-gradient-to-br from-gray-50 via-blue-50/30 to-teal-50/30 py-10 lg:py-8 overflow-hidden">
      {/* Effets de fond décoratifs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header de section */}
        <div className="text-center mb-8">
          <h2 className="text-2xl lg:text-5xl font-extrabold text-gray-900 mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
            Contactez-nous
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Notre équipe est à votre disposition pour répondre à toutes vos questions et vous aider à planifier votre séjour idéal.
          </p>
          <div className="w-24 h-1.5 bg-blue-500 mx-auto mt-4 rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* COLONNE GAUCHE : Informations de contact */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <ContactInfoCard
              icon={<Building className="h-5 w-5" />}
              title="Hôtel"
              content={hotel?.nom || 'HôtelConnect'}
              gradient="from-blue-500 to-blue-600"
            />

            <ContactInfoCard
              icon={<MapPin className="h-5 w-5" />}
              title="Adresse"
              content={
                <>
                  <p>{localisation?.adresse}</p>
                </>
              }
              gradient="from-blue-500 to-blue-600"
            />

            <ContactInfoCard
              icon={<Phone className="h-5 w-5" />}
              title="Téléphone"
              content={contact?.telephone}
              href={`tel:${contact?.telephone}`}
              gradient="from-purple-500 to-purple-600"
            />

            <ContactInfoCard
              icon={<Mail className="h-5 w-5" />}
              title="Email"
              content={contact?.email}
              href={`mailto:${contact?.email}`}
              gradient="from-pink-500 to-pink-600"
            />
            {/* Horaires */}
            {politiques && (
              <div className="bg-white rounded-xl p-3 shadow-md border border-gray-100">
                <div className="flex items-center gap-3 ">
                  <div className="p-2 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl">
                    <Clock className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900">Horaires</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Check-in:</span>
                    <span className="font-semibold text-gray-900">{politiques.check_in_time}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Check-out:</span>
                    <span className="font-semibold text-gray-900">{politiques.check_out_time}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* COLONNE DROITE : Formulaire */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-8 lg:p-10">
              
              {/* Messages de statut */}
              {formState.success && (
                <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-2xl flex items-center gap-3 animate-fade-in">
                  <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">Message envoyé avec succès !</p>
                    <p className="text-sm text-green-700">Nous vous répondrons dans les plus brefs délais.</p>
                  </div>
                </div>
              )}

              {formState.error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-2xl flex items-center gap-3 animate-fade-in">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <p className="text-sm">{formState.error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Ligne 1 : Nom et Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField
                    icon={<User className="h-5 w-5" />}
                    label="Nom complet"
                    name="name"
                    type="text"
                    placeholder="Jean Dupont"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />

                  <InputField
                    icon={<Mail className="h-5 w-5" />}
                    label="Email"
                    name="email"
                    type="email"
                    placeholder="jean.dupont@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Ligne 2 : Téléphone et Sujet */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField
                    icon={<Phone className="h-5 w-5" />}
                    label="Téléphone (optionnel)"
                    name="phone"
                    type="tel"
                    placeholder="+212 6XX-XXXXXX"
                    value={formData.phone}
                    onChange={handleChange}
                  />

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Type de la demande
                    </label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-white"
                    >
                      <option value="information">Demande d'information</option>
                      <option value="reservation">Réservation</option>
                      <option value="modification">Modification de réservation</option>
                      <option value="annulation">Annulation</option>
                      <option value="reclamation">Réclamation</option>
                      <option value="autre">Autre</option>
                    </select>
                  </div>
                </div>

                {/* Ligne 3 : Dates et Invités (si réservation) */}
                {formData.subject === 'reservation' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-blue-50/50 rounded-2xl border border-blue-100">
                    <InputField
                      icon={<Calendar className="h-5 w-5" />}
                      label="Date d'arrivée"
                      name="checkIn"
                      type="date"
                      value={formData.checkIn}
                      onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]}
                    />

                    <InputField
                      icon={<Calendar className="h-5 w-5" />}
                      label="Date de départ"
                      name="checkOut"
                      type="date"
                      value={formData.checkOut}
                      onChange={handleChange}
                      min={formData.checkIn || new Date().toISOString().split('T')[0]}
                    />

                    <InputField
                      icon={<User className="h-5 w-5" />}
                      label="Nombre de personnes"
                      name="guests"
                      type="number"
                      min="1"
                      max="10"
                      value={formData.guests}
                      onChange={handleChange}
                    />
                  </div>
                )}

                {/* Message */}
                <div>
                    <InputField
                        icon={<ClosedCaption className="h-5 w-5" />}
                        label="Sujet"
                        name="sujet"
                        type="text"
                        placeholder="Décrivez votre sujet ..."
                        value={formData.sujet}
                        onChange={handleChange}
                  />
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Message
                  </label>
                  <div className="relative">
                    <div className="absolute top-3 left-3 text-gray-400">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows="6"
                      required
                      placeholder="Décrivez votre demande en détail..."
                      className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 resize-none"
                    ></textarea>
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Minimum 10 caractères - {formData.message.length}/500
                  </p>
                </div>

                {/* Bouton de soumission */}
                <button
                  type="submit"
                  disabled={formState.loading || formState.success}
                  className="w-full group relative bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700  text-white py-4 px-8 rounded-2xl font-bold shadow-xl transition-all duration-300 transform hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none overflow-hidden"
                >
                  {/* Effet de brillance */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                  
                  <div className="relative flex items-center justify-center space-x-3">
                    {formState.loading ? (
                      <>
                        <Loader className="h-5 w-5 animate-spin" />
                        <span>Envoi en cours...</span>
                      </>
                    ) : formState.success ? (
                      <>
                        <CheckCircle2 className="h-5 w-5" />
                        <span>Message envoyé !</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        <span>Envoyer le message</span>
                      </>
                    )}
                  </div>
                </button>

                <p className="text-center text-sm text-gray-500">
                  En soumettant ce formulaire, vous acceptez notre{' '}
                  <a href="#" className="text-blue-600 hover:underline font-semibold">
                    politique de confidentialité
                  </a>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

// =====================================================
// 📄 COMPOSANT RÉUTILISABLE - ContactInfoCard
// =====================================================

const ContactInfoCard = memo(({ icon, title, content, href, gradient }) => {
  const CardContent = (
    <div className="bg-white rounded-xl p-3 shadow-lg border border-gray-100 hover:shadow-md transition-all duration-300 group">
      <div className="flex items-start gap-3">
        <div className={`p-2 bg-gradient-to-br ${gradient} rounded-xl flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
          <div className="text-white">
            {icon}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900 ">{title}</h3>
          <div className="text-gray-600 text-sm break-words group-hover:text-gray-900 transition-colors">
            {content}
          </div>
        </div>
      </div>
    </div>
  );

  return href ? (
    <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
      {CardContent}
    </a>
  ) : (
    CardContent
  );
});

// =====================================================
// 📄 COMPOSANT RÉUTILISABLE - InputField
// =====================================================

const InputField = memo(({ icon, label, name, type, placeholder, value, onChange, required, min, max }) => {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute top-1/2 -translate-y-1/2 left-3 text-gray-400">
            {icon}
          </div>
        )}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          min={min}
          max={max}
          placeholder={placeholder}
          className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
        />
      </div>
    </div>
  );
});

// Display names
ContactSection.displayName = 'ContactSection';
ContactInfoCard.displayName = 'ContactInfoCard';
InputField.displayName = 'InputField';

export default ContactSection;
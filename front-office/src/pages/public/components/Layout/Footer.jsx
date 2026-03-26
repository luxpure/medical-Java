import { memo } from 'react';
import { 
  Phone, Mail, MapPin, Facebook, Instagram, 
  Twitter, Linkedin, Heart, Shield, Clock, Globe 
} from 'lucide-react';

const FooterBookingEngine = memo(({ hotelData }) => {
  const hotel = hotelData?.hotel;
  const contact = hotel?.contact;
  const localisation = hotel?.localisation;

  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white mt-16 relative overflow-hidden">
      {/* Effet de fond décoratif */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-teal-500 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Section principale */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          
          {/* Colonne 1 : À propos */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-teal-600 rounded-xl flex items-center justify-center">
                <span className="text-white text-xl font-bold">
                  {hotel?.nom?.charAt(0) || 'H'}
                </span>
              </div>
              <h3 className="text-xl font-bold">{hotel?.nom || 'HôtelConnect'}</h3>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              {hotel?.description?.substring(0, 120) || 'Votre confort est notre priorité'}...
            </p>
            {hotel?.etoiles && (
              <div className="flex gap-1">
                {Array.from({ length: hotel.etoiles }, (_, i) => (
                  <div key={i} className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">★</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Colonne 2 : Contact */}
          <div>
            <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Phone className="h-5 w-5 text-teal-400" />
              Contact
            </h4>
            <div className="space-y-3 text-sm">
              {contact?.telephone && (
                <a 
                  href={`tel:${contact.telephone}`}
                  className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
                >
                  <Phone className="h-4 w-4 text-teal-400 group-hover:scale-110 transition-transform" />
                  {contact.telephone}
                </a>
              )}
              {contact?.email && (
                <a 
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
                >
                  <Mail className="h-4 w-4 text-teal-400 group-hover:scale-110 transition-transform" />
                  {contact.email}
                </a>
              )}
              {contact?.site_web && (
                <a 
                  href={contact.site_web}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
                >
                  <Globe className="h-4 w-4 text-teal-400 group-hover:scale-110 transition-transform" />
                  Site officiel
                </a>
              )}
            </div>
          </div>

          {/* Colonne 3 : Localisation */}
          <div>
            <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-teal-400" />
              Adresse
            </h4>
            <div className="space-y-2 text-sm text-gray-400">
              {localisation?.adresse && <p>{localisation.adresse}</p>}
              {localisation?.ville && <p>{localisation.ville}</p>}
              {localisation?.pays && (
                <p className="font-semibold text-white">{localisation.pays}</p>
              )}
            </div>
          </div>

          {/* Colonne 4 : Horaires & Infos */}
          <div>
            <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-teal-400" />
              Informations
            </h4>
            <div className="space-y-3 text-sm text-gray-400">
              {hotel?.politiques?.check_in_time && (
                <div>
                  <p className="text-white font-semibold mb-1">Check-in</p>
                  <p>{hotel.politiques.check_in_time}</p>
                </div>
              )}
              {hotel?.politiques?.check_out_time && (
                <div>
                  <p className="text-white font-semibold mb-1">Check-out</p>
                  <p>{hotel.politiques.check_out_time}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Séparateur */}
        <div className="border-t border-gray-700 my-8"></div>

        {/* Section réseaux sociaux */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          
          {/* Réseaux sociaux */}
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">Suivez-nous :</span>
            <div className="flex gap-3">
              <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-blue-600 rounded-full flex items-center justify-center transition-all duration-300 group hover:scale-110">
                <Facebook className="h-5 w-5 text-gray-400 group-hover:text-white" />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-pink-600 rounded-full flex items-center justify-center transition-all duration-300 group hover:scale-110">
                <Instagram className="h-5 w-5 text-gray-400 group-hover:text-white" />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-blue-400 rounded-full flex items-center justify-center transition-all duration-300 group hover:scale-110">
                <Twitter className="h-5 w-5 text-gray-400 group-hover:text-white" />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-blue-700 rounded-full flex items-center justify-center transition-all duration-300 group hover:scale-110">
                <Linkedin className="h-5 w-5 text-gray-400 group-hover:text-white" />
              </a>
            </div>
          </div>

          {/* Copyright */}
          <div className="text-center md:text-right">
            <p className="text-gray-400 text-sm flex items-center gap-2 justify-center md:justify-end">
              © 2025 {hotel?.nom || 'HôtelConnect'}. 
              <span className="flex items-center gap-1">
                Fait avec <Heart className="h-4 w-4 text-red-500 fill-red-500 animate-pulse" />
              </span>
            </p>
            <div className="flex items-center justify-center md:justify-end gap-4 mt-2 text-xs text-gray-500">
              <a href="#" className="hover:text-white transition-colors">Conditions générales</a>
              <span>•</span>
              <a href="#" className="hover:text-white transition-colors">Politique de confidentialité</a>
            </div>
          </div>
        </div>

        {/* Badge de sécurité */}
        <div className="mt-8 pt-6 border-t border-gray-700">
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-green-400" />
              <span>Paiement sécurisé</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-red-400" />
              <span>Satisfaction garantie</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-400" />
              <span>Support 24/7</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
});

export default FooterBookingEngine;
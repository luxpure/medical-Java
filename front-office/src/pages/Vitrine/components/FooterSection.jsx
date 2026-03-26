import {useState,useRef,useEffect} from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Phone, Sparkles, MapPin, Linkedin, Twitter, Facebook, Instagram,ArrowUp,Send,Building,Users,BookOpen,Scale} from 'lucide-react';

const FooterSection = () => {
  const navigate = useNavigate();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const footerRef = useRef(null);

  const handleNavigation = (path) => navigate(path);
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

useEffect(() => {
  const handleScroll = () => {
    const footer = document.querySelector("footer");
    if (!footer) return;

    const footerTop = footer.getBoundingClientRect().top;
    const windowHeight = window.innerHeight;

    setShowScrollTop(footerTop < windowHeight); // bouton visible quand le footer est visible
  };

  window.addEventListener("scroll", handleScroll);
  handleScroll(); // check au chargement

  return () => window.removeEventListener("scroll", handleScroll);
}, []);
  // Données pour les liens du footer
  const footerSections = {
    produit: {
      title: "Produit",
      icon: Building,
      links: [
        { label: "Accueil", path: "/" },
        { label: "À Propos", path: "/about" },
        { label: "Solutions", path: "/solutions" },
        { label: "Tarifs", path: "/pricing" },
        { label: "Contact", path: "/contact" }
      ]
    },
    ressources: {
      title: "Ressources",
      icon: BookOpen,
      links: [
        { label: "Documentation", action: () => window.open("/documentation", "_blank") },
        { label: "Blog", action: () => window.open("/BlogPost", "_blank") },
        { label: "Centre d'Aide", action: () => window.open("#", "_blank") },
        { label: "Guides", action: () => window.open("#", "_blank") }
      ]
    },
    legal: {
      title: "Légal",
      icon: Scale,
      links: [
        { label: "Mentions Légales", action: () => window.open("#", "_blank") },
        { label: "Politique de Confidentialité", action: () => window.open("#", "_blank") },
      ]
    }
  };

  const socialLinks = [
    { 
      name: "LinkedIn", 
      icon: Linkedin, 
      url: "#",
      color: "hover:bg-blue-500/20 hover:text-blue-400"
    },
    { 
      name: "Twitter", 
      icon: Twitter, 
      url: "#",
      color: "hover:bg-sky-500/20 hover:text-sky-400"
    },
    { 
      name: "Facebook", 
      icon: Facebook, 
      url: "#",
      color: "hover:bg-blue-600/20 hover:text-blue-500"
    },
    { 
      name: "Instagram", 
      icon: Instagram, 
      url: "#",
      color: "hover:bg-pink-500/20 hover:text-pink-400"
    }
  ];

  const contactInfo = [
    {
      icon: Mail,
      label: "Email",
      value: "luxpure20@gmail.com",
      link: "mailto:luxpure20@gmail.com"
    },
    {
      icon: Phone,
      label: "Téléphone",
      value: "+212 5 22 21 44 94",
      link: "tel:+212522214494"
    },
    {
      icon: MapPin,
      label: "Adresse",
      value: "Bd Dammam, Technopark-Bureau 371, Casablanca, Maroc"
    }
  ];

  return (
    <footer className="bg-linear-to-b from-[#0F172A] to-[#1E293B] text-white relative overflow-hidden">
      
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute bottom-10 left-10 w-64 h-64 bg-[#00BCD4] rounded-full mix-blend-multiply filter blur-3xl"></div>
        <div className="absolute top-10 right-10 w-80 h-80 bg-[#5E35B1] rounded-full mix-blend-multiply filter blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 lg:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            <div className="space-y-8">
              <div
                className="flex items-center gap-3 cursor-pointer group"
                onClick={() => handleNavigation("/")}
              >
                <img
                  src="/images/luxtech-logo.png"
                  alt="Luxpure - Hotel Management Platform"
                  className="h-12 logo-white w-auto transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <p className="font-inter text-gray-300 leading-relaxed max-w-md text-base sm:text-lg">
                Startup marocaine innovante spécialisée dans la digitalisation du tourisme.
                Des solutions SaaS modernes pour Hébergement, agences et acteurs régionaux.
              </p>
              <div className="space-y-3">
                {contactInfo.map((contact, index) => {
                  const Icon = contact.icon;
                  return (
                    <div key={index} className="flex items-center gap-3 text-gray-300 text-sm">
                      <Icon size={18} className="text-[#00BCD4]" />
                      {contact.link ? (
                        <a href={contact.link} className="hover:text-[#00BCD4] transition">
                          {contact.value}
                        </a>
                      ) : (
                        <span>{contact.value}</span>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-3 pt-4">
                {socialLinks.map((social, index) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={index}
                      href={social.url}
                      title={social.name}
                      className={`w-10 h-10 flex items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm transition transform hover:scale-110 ${social.color}`}
                    >
                      <Icon size={18} />
                    </a>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-rows-auto gap-12">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-8">
                {Object.entries(footerSections).map(([key, section]) => {
                  const Icon = section.icon;
                  return (
                    <div key={key} className="space-y-4">
                      <div className="flex items-center gap-2">
                        <Icon size={18} className="text-[#00BCD4]" />
                        <h3 className="text-white font-semibold">{section.title}</h3>
                      </div>
                      <ul className="space-y-2">
                        {section.links.map((link, index) => (
                          <li key={index}>
                            <button
                              onClick={link.path ? () => handleNavigation(link.path) : link.action}
                              className="text-gray-400 hover:text-[#00BCD4] text-sm transition transform hover:translate-x-1"
                            >
                              {link.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
              <div className="bg-linear-to-r from-[#1A237E]/20 to-[#5E35B1]/20 backdrop-blur-lg rounded-2xl p-4 sm:p-6 border border-[#5E35B1]/30">
                <div className="flex flex-col gap-5">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      Restez Informé
                    </h3>
                    <p className="text-gray-300 text-sm sm:text-base">
                      Recevez les dernières actualités sur la digitalisation touristique.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      placeholder="Votre email professionnel"
                      className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00BCD4]"
                    />
                    <button className="bg-linear-to-r from-[#00BCD4] to-[#1A237E] px-6 py-2 rounded-xl text-white font-semibold hover:scale-105 transition flex items-center justify-center gap-2 whitespace-nowrap">
                      <Send size={18} />
                      S'abonner
                    </button>
                  </div>

                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-700/50 mt-8 pt-4">
            <div className="flex flex-col lg:flex-row justify-between items-center gap-6 text-sm text-gray-400">

              <p>© {new Date().getFullYear()} LuxTech. Tous droits réservés.</p>

              <div className="flex flex-wrap gap-6 justify-center">
                <button onClick={() => handleNavigation("/contact")} className="hover:text-[#00BCD4]">
                  Contact
                </button>
                <a href="#" className="hover:text-[#00BCD4]">Support</a>
                <a href="#" className="hover:text-[#00BCD4]">Plan du Site</a>
                <button onClick={scrollToTop} className="hover:text-[#00BCD4]">
                  Haut de page ↑
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Floating CTA */}
      
      {/* Floating CTA */}
      <div className="fixed bottom-6 right-0 z-50 flex flex-col gap-4 items-end">
        {/* Contact Button - toujours visible */}
        <div className="relative group">
          {/* Effet de lueur pulsante derrière le bouton */}
          <div className="absolute -inset-1 bg-linear-to-r from-[#00BCD4] to-[#8465c1] rounded-full blur opacity-30 group-hover:opacity-60 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
          
          <button
            onClick={() => handleNavigation("/contact")}
            className="relative flex items-center gap-3 bg-linear-to-r from-[#1A237E] to-[#5E35B1] text-white px-6 py-3 rounded-full shadow-2xl overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95 border border-white/10"
          >
            {/* Fond dégradé qui apparaît au hover */}
            <div className="absolute inset-0 bg-linear-to-r from-[#00BCD4] to-[#5E35B1] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Icône Robot avec animation de flottement */}
            <div className="relative z-10">
              <Mail 
                size={24} 
                className="text-[#00BCD4] group-hover:text-white transform transition-all duration-500 group-hover:rotate-360 animate-bounce-subtle" 
              />
            </div>

            {/* Texte */}
            <span className="relative z-10 font-bold text-sm sm:text-base tracking-wide flex items-center gap-2">
              contactez-Nous
              <Sparkles size={14} className="animate-pulse text-yellow-400 group-hover:rotate-12" />
            </span>

            {/* Effet de brillance qui passe sur le bouton (Shine effect) */}
            <div className="absolute top-0 -inset-full h-full w-1/2 z-20 block transform -skew-x-12 bg-linear-to-r from-transparent to-white/20 opacity-40 group-hover:animate-shine" />
          </button>
        </div>

        {/* Scroll to Top - apparaît seulement quand footer est visible */}
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            className="w-12 h-12 bg-linear-to-r from-[#00BCD4] to-[#5E35B1] text-white rounded-full flex items-center justify-center shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 group"
            title="Retour en haut"
          >
            <ArrowUp size={20} className="group-hover:-translate-y-1 transition-transform duration-300" />
          </button>
        )}
      </div>
       <div ref={footerRef} className="w-full h-1"></div>
    </footer>
  );
};

export default FooterSection;
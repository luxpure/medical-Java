import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Star, ArrowRight, ShieldCheck } from 'lucide-react';

import SectionContainer from '../shared/components/atoms/SectionContainer';
import ContentWrapper from '../shared/components/atoms/ContentWrapper';
import SectionHeader from '../shared/components/molecules/SectionHeader';
import AnimatedElement from '../shared/components/atoms/AnimatedElement';

const PricingSection = () => {
  const navigate = useNavigate();

  // Données du plan unique basées sur l'image fournie
  const singlePlan = {
    name: 'Pro',
    price: 129,
    badge: 'Annuel -17%',
    tagline: 'Solution complète pour Hôtels & Agences',
    description: 'Optimisé pour la croissance de votre activité touristique.',
    //billingInfo: 'facturé annuellement',
    features: [
          'Outils avancés',
          'Automatisations',
          'Reporting',
          'Support prioritaire'
    ]
  };

  return (
    <SectionContainer bgColor="bg-gradient-to-br from-gray-50 to-white" withGradientBlobs>
      <ContentWrapper>

        {/* Header - Plus de Tabs, focus sur la simplicité */}
        <SectionHeader
          title="Un tarif"
          highlightText="unique & transparent"
          description="Profitez de la puissance de LuxTech avec un plan tout-en-un conçu pour tous les acteurs du tourisme."
        />

        {/* Pricing Card Unique */}
        <div className="flex justify-center mt-12">
          <AnimatedElement
            animation="fade-up"
            delay={200}
            className="w-full max-w-lg"
          >
            <div className="relative bg-white border-2 border-[#00BCD4] rounded-[2.5rem] p-8 shadow-xl transition-transform hover:scale-[1.02] duration-300">
              
              {/* Badge de réduction permanent */}
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-linear-to-r from-[#00BCD4] to-[#5E35B1] text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg flex items-center gap-2">
                <Star size={16} fill="white" />
                {singlePlan.badge}
              </div>

              {/* Titre et sous-titre */}
              <div className="text-center mb-10">
                <h3 className="text-4xl font-black text-gray-900 mb-3">
                  {singlePlan.name}
                </h3>
                <div className="inline-block px-4 py-1 rounded-lg bg-[#00BCD4]/10 text-[#00BCD4] font-bold text-sm mb-4">
                   {singlePlan.tagline}
                </div>
                <p className="text-gray-500 font-medium">
                  {singlePlan.description}
                </p>
              </div>

              {/* Section Prix - Style Image */}
              <div className="text-center mb-2">
                <span className="text-gray-400 text-lg mr-2 font-medium">À partir de</span>
                <span className="text-5xl font-black text-gray-900 tracking-tighter">
                  {singlePlan.price} MAD
                </span>
                <span className="text-gray-400 text-2xl font-medium"> /mois</span>
              </div>
              <p className="text-center text-gray-400 text-xs uppercase tracking-[0.2em] font-bold mb-10">
                {singlePlan.billingInfo}
              </p>

              {/* Liste des fonctionnalités */}
              <div className="grid grid-cols-1 gap-4 mb-12">
                {singlePlan.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-4 group">
                    <div className="w-7 h-7 bg-[#00BCD4]/10 rounded-full flex items-center justify-center transition-colors group-hover:bg-[#00BCD4] group-hover:text-white">
                      <Check size={18} className="text-[#00BCD4] group-hover:text-white" />
                    </div>
                    <span className="text-gray-700 text-lg font-medium tracking-tight">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>

              {/* Bouton CTA */}
              <div className="space-y-4">
                <button
                  onClick={() => navigate('/contact')}
                  className="w-full py-5 rounded-2xl font-bold text-white text-xl bg-linear-to-r from-[#00BCD4] to-[#5E35B1] hover:shadow-[0_10px_25px_rgba(0,188,212,0.4)] transition-all flex justify-center items-center gap-3 active:scale-95"
                >
                  Demander une démo
                  <ArrowRight size={24} />
                </button>
              </div>

            </div>
          </AnimatedElement>
        </div>

         {/* Footer Links */}
        <AnimatedElement animation="fade-up" delay={400}>
          <div className="flex justify-center gap-6 mt-16 text-[#00BCD4] font-semibold">
            <button onClick={() => navigate('/pricing')} className="hover:underline">
              Voir tous les détails
            </button>
            <span className="text-gray-300">•</span>
            <button onClick={() => navigate('/contact')} className="hover:underline">
              Nous contacter
            </button>
          </div>
        </AnimatedElement>

      </ContentWrapper>
    </SectionContainer>
  );
};

export default PricingSection;
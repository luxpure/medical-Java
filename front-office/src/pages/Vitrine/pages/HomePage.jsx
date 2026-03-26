import React from "react";
import HeroSection from "../components/HeroSection";
import AboutSection from "../components/AboutSection";
import FeaturesSection from "../components/FeaturesSection";
import BenefitsSection from "../components/BenefitsSection";
import ForWhomSection from "../components/ForWhomSection";
import TourismSection from '../components/TourismSection';
import PricingSection from "../components/PricingSection";
import PartnersSection from "../components/PartnersSection";
import FAQSection from "../components/FAQSection";
import ContactSection from "../components/ContactSection";
import FooterSection from "../components/FooterSection";

const HomePage = ({ onGetStartedClick, onLoginClick}) => {
  
  return (
    <div className="homepage">
      {/* Section Hero - Remplace l'ancien contenu simple */}
      <HeroSection 
        onLoginClick={onLoginClick}
        onGetStartedClick={onGetStartedClick}
      />
      <AboutSection />
      <BenefitsSection />
      <ForWhomSection/>
      <TourismSection
        onLoginClick={onLoginClick}
        onGetStartedClick={onGetStartedClick}
      />
      <PricingSection />
      <PartnersSection />
      <FAQSection
       onLoginClick={onLoginClick}
      onGetStartedClick={onGetStartedClick}/>
      <ContactSection/>
      <FooterSection/>
    
    </div>
  );
};

export default HomePage;
import { memo } from 'react';
import ContactSection from './components/ContactSection';
import AboutHotelSection from './components/AboutHotelSection';
import TypeChambresSection from './components/TypeChambresSection';
import EquipementsServicesSection from './components/EquipementsServicesSection';
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';

const HotelPresentation = ({ hotelData }) => {
  if (!hotelData) return null;

  return (
    <div className="space-y-0">
      <AboutHotelSection hotelData={hotelData} />
      <EquipementsServicesSection 
        equipements={hotelData.equipements}
        services={hotelData.services} 
      />
      <TypeChambresSection 
        chambres={hotelData.chambres} 
        chambresStats={hotelData.chambres_stats}
      />
      <GoogleReCaptchaProvider reCaptchaKey="6LdqRkQsAAAAAH1i86g4ahMrl-bczrhf775vb-Qg">
        <ContactSection hotelData={hotelData} />
      </GoogleReCaptchaProvider>
    </div>
  );
};

export default memo(HotelPresentation);
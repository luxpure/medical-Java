import React, { useState } from 'react';
import ContactForm from '../shared/components/organisms/ContactForm';
import SectionContainer from '../shared/components/atoms/SectionContainer';
import ContentWrapper from '../shared/components/atoms/ContentWrapper';
import SectionHeader from '../shared/components/molecules/SectionHeader';
import AnimatedElement from '../shared/components/atoms/AnimatedElement';

const ContactSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: intégration API / backend
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <SectionContainer
      bgColor="bg-gradient-to-br from-gray-50 to-white"
      withGradientBlobs
    >
      <ContentWrapper maxWidth="max-w-6xl">

        {/* Header */}
        <SectionHeader
          title="Prêt à"
          highlightText="commencer"
          description="Discutons de votre projet et découvrez comment LuxTech peut transformer votre activité hôtelière."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8">

          {/* Left Content */}
          <AnimatedElement animation="fade-right">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg space-y-4">
              <h3 className="text-2xl font-bold text-gray-900">
                Parlons de votre projet
              </h3>

              <p className="text-gray-600 leading-relaxed">
                Notre équipe d'experts marocains vous accompagne dans la
                digitalisation de votre activité hôtelière, avec des solutions
                adaptées au marché local.
              </p>

              <div className="flex items-center gap-2 text-[#00BCD4] font-semibold">
                <span className="w-2 h-2 bg-[#00BCD4] rounded-full animate-pulse" />
                Réponse sous 24h garantie
              </div>
            </div>
          </AnimatedElement>

          {/* Form */}
          <AnimatedElement animation="fade-left" delay={150}>
              <form onSubmit={handleSubmit} className="space-y-6">
                <ContactForm/>
              </form>

            {/* Contact Info */}
            <div className="mt-6 text-center text-gray-600">
              Ou contactez-nous par{' '}
              <a
                href="mailto:contact@luxtech.ma"
                className="text-[#00BCD4] font-semibold hover:underline"
              >
                email
              </a>{' '}
              ou{' '}
              <a
                href="tel:+212500000000"
                className="text-[#00BCD4] font-semibold hover:underline"
              >
                téléphone
              </a>
            </div>
          </AnimatedElement>

        </div>
      </ContentWrapper>
    </SectionContainer>
  );
};

export default ContactSection;

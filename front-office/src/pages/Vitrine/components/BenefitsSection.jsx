// vitrine/homepage/components/BenefitsSection.jsx (REFACTORISÉ)
import React from 'react';
import { MapPin, Package, DollarSign, Zap, Users, Target } from 'lucide-react';
import SectionContainer from '../shared/components/atoms/SectionContainer';
import ContentWrapper from '../shared/components/atoms/ContentWrapper';
import SectionHeader from '../shared/components/molecules/SectionHeader';
import FeatureCard from '../shared/components/molecules/FeatureCard';
import useIntersectionObserver from '../shared/hooks/useIntersectionObserver';

const BenefitsSection = () => {
  const [sectionRef, isVisible] = useIntersectionObserver();

  const benefits = [
    {
      icon: MapPin,
      title: 'Technologie Locale',
      description: 'Solution conçue spécifiquement pour le marché marocain.',
      features: [
        'Adaptée aux spécificités locales',
        'Conforme aux régulations',
        'Optimisée contexte national'
      ],
      details: `Technologie 100% adaptée au marché marocain.LuxTech est conçue en tenant compte des réalitésopérationnelles, économiques et réglementaires dusecteur touristique marocain.Développée au Maroc pour accompagner la réussitedu tourisme marocain avec une solution simple,conforme et performante.`
    },
    {
      icon: Package,
      title: 'Solution Complète',
      description: 'Tous vos outils réunis dans une plateforme unifiée.',
      features: [
        'Interface centralisée',
        'Modules intégrés',
        'Gestion simplifiée'
      ],
      details: `LuxTech réunit l’ensemble des outils essentiels à lagestion touristique dans une seule plateformeintelligente, centralisée et connectée.Notre solution élimine la multiplication des logiciels etpermet aux professionnels de piloter leur activité depuisun environnement unique, sécurisé et facile à utiliser.Un seul outil, une vision globale, une performancedurable`
    },
    {
      icon: DollarSign,
      title: 'Économique',
      description: 'Plus abordable que les solutions internationales.',
      features: [
        'Prix adapté localement',
        'Coûts réduits',
        'Meilleur rapport qualité-prix'
      ],
      details: `Une Solution Accessible et Rentable LuxTech propose une tarification adaptée aux réalités économiques du marché marocain, permettant aux établissements touristiques et aux agences de voyage d’accéder à des solutions digitales performantes sans supporter des coûts excessifs. Notre modèle économique est conçu pour offrir un excellent équilibre entre qualité, performance et accessibilité.Une solution performante et accessible, pensée pour maximiser votre rentabilité tout en maîtrisant vos coûts`
    },
    {
      icon: Zap,
      title: 'Déploiement Rapide',
      description: 'Mise en place accélérée pour résultats immédiats.',
      features: [
        'Installation rapide',
        'Configuration simple',
        'Résultats visibles'
      ],
      details: `Une Mise en Place Simple, Rapide et Efficace LuxTech est conçue pour être opérationnelle en un tempsrecord, permettant aux établissements et agences decommencer à utiliser la plateforme sans complexitétechnique.Notre processus de déploiement optimisé garantit une priseen main rapide et des résultats visibles dès les premièressemaines.`
    },
    {
      icon: Users,
      title: 'Support Local',
      description: 'Accompagnement personnalisé pour votre réussite.',
      features: [
        'Support dédié',
        'Formations adaptées',
        'Assistance continue'
      ],
      details: `Support un Accompagnement de Proximité pour Votre Réussite Chez LuxTech, nous plaçons l’humain au cœur de notre approche.  Notre équipe locale accompagne chaque client de manière personnalisée  afin de garantir une adoption réussie de la plateforme et une performance durable.`
    },
    {
      icon: Target,
      title: 'Vision 2030',
      description: 'Aligné avec les objectifs de développement du Maroc.',
      features: [
        'Stratégie nationale',
        'Transformation digitale',
        'Économie locale'
      ],
      details: `LuxTech s’inscrit pleinement dans la dynamique de développement du Maroc à l’horizon 2030, en accompagnant la transformation digitale du secteur touristique et en renforçant sa compétitivitéà l’échelle régionale et internationale.Notre plateforme contribue activement à la modernisation des infrastructures touristiques et à la créationde valeur durable pour l’économie nationale.`
    },
  ];

  

  return (
    <div ref={sectionRef}> 
      <SectionContainer 
        withGradientBlobs
        py="py-6 lg:py-8"
      >
        <ContentWrapper maxWidth="max-w-6xl">
          
          <SectionHeader
            title="Pourquoi"
            highlightText="LuxTech"
            subtitle=""
            description="Une solution marocaine innovante conçue pour vos besoins"
            isVisible={isVisible}
          />

          {/* Benefits Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
            {benefits.map((benefit, index) => (
              <FeatureCard
                key={benefit.title}
                icon={benefit.icon}
                title={benefit.title}
                description={benefit.description}
                features={benefit.features}
                details={benefit.details}
                isVisible={isVisible}
                index={index}
                variant="compact"
              />
            ))}
          </div>
        </ContentWrapper>
      </SectionContainer>
    </div>
  );
};

export default React.memo(BenefitsSection);
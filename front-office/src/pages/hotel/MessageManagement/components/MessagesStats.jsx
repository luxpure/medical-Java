import {memo} from 'react';
import { Mail, AlertCircle, CheckCircle, Archive} from 'lucide-react';
import StatCard from '../../../../components/common/UI/StatCard';

/**
 * 📊 Cartes de statistiques des messages
 */

const MessagesStats = memo(({ stats, loading = false }) => {
  // Sécurisation : Si stats est null ou undefined, on utilise un objet vide
  const safeStats = stats?.statistiques_generales || {};

  const statCards = [
    {
      title: 'Total',
      value: safeStats.total || 0, // Valeur par défaut 0
      icon: <Mail className="h-6 w-6" />,
      color: "blue", 
      loading
    },
    {
      title: 'Non lus',
      value: safeStats.non_lus || 0,
      icon: <AlertCircle className="h-6 w-6" />,
      color: "red", 
      loading
    },
    {
      title: 'Traités',
      value: safeStats.traites || 0,
      icon: <CheckCircle className="h-6 w-6" />,
      color: "green", 
      loading
    },
    {
      title: 'Archivés',
      value: safeStats.archives || 0,
      icon: <Archive className="h-6 w-6" />,
      color: "gray", 
      loading
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
      {statCards.map((card, index) => (
        <StatCard
          key={index}
          title={card.title}
          value={card.value}
          icon={card.icon}
          color={card.color}
          loading={card.loading}
        />
      ))}
    </div>
  );
});
MessagesStats.displayName = 'MessagesStats';
export default MessagesStats;
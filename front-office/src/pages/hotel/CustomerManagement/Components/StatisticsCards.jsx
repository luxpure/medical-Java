import React, { memo } from 'react';
import { Users, TrendingUp, Calendar, Star } from 'lucide-react';
import StatCard from '../../../../components/common/UI/StatCard';

const StatisticsCards = memo(({ statistics, loadingStats = false }) => {
  
  const data = statistics || {};

  const statCards = [
    {
      title: 'Total Clients',
      value: data.total?.toLocaleString() || '0',
      icon: <Users className="h-6 w-6" />,
      color: "blue",
      loading: loadingStats
    },
    {
      title: 'Clients Actifs',
      value: data.active?.toLocaleString() || '0',
      icon: <TrendingUp className="h-6 w-6" />,
      color: "green",
      loading: loadingStats
    },
    {
      title: 'Arrivées Prochaines',
      value: data.upcoming?.toLocaleString() || '0',
      icon: <Calendar className="h-6 w-6" />,
      color: "orange",
      loading: loadingStats
    },
    {
      title: 'Clients Fidèles',
      value: data.loyal?.toLocaleString() || '0',
      icon: <Star className="h-6 w-6" />,
      color: "purple",
      loading: loadingStats
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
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

StatisticsCards.displayName = 'StatisticsCards';

export default StatisticsCards;
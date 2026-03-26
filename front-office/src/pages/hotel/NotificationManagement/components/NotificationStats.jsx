// components/NotificationStats.jsx
import React, { memo } from 'react';
import { Bell, EyeOff, Eye, TrendingUp } from 'lucide-react';
import StatCard from '../../../../components/common/UI/StatCard';


const NotificationStats = memo(({ stats, loading }) => {
  const statCards = [
  {
    title: 'Total des notifications',
    value: stats.total,
    subtitle: 'Depuis le début',
    icon: <Bell className="h-6 w-6" />, 
    color: 'blue'
  },
  {
    title: 'Non lues',
    value: stats.unread,
    subtitle: 'En attente de lecture',
    icon: <EyeOff className="h-6 w-6" />, 
    color: 'red'
  },
  {
    title: 'Lues',
    value: stats.read,
    subtitle: 'Notifications lues',
    icon: <Eye className="h-6 w-6" />, 
    color: 'green'
  },
  {
    title: 'Taux de lecture',
    value: stats.total > 0 
      ? `${Math.round((stats.read / stats.total) * 100)}%`
      : '0%',
    subtitle: 'Performance',
    icon: <TrendingUp className="h-6 w-6" />, 
    color: 'purple'
  }
];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((card, index) => (
        <StatCard
          key={index}
          {...card}
          loading={loading}
        />
      ))}
    </div>
  );
});

NotificationStats.displayName = 'NotificationStats';

export default NotificationStats;
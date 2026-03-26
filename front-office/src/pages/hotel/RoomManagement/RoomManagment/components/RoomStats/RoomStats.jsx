// components/hotel/RoomManagement/components/RoomStats/RoomStats.jsx
import React, { memo } from 'react';
import { TrendingUp, CheckCircle, XCircle, Settings, Home } from 'lucide-react';
import StatCard from '../../../../../../components/common/UI/StatCard';

const RoomStats = memo(({ stats, loading = false }) => {
  const { total, available, occupied, maintenance } = stats;

  // 🔥 Configuration des cartes de statistiques
  const statCards = [
    {
      title: "Total chambres",
      value: total,
      icon: <TrendingUp className="h-6 w-6" />,
      color: "blue",
      loading
    },
    {
      title: "Disponibles",
      value: available,
      icon: <CheckCircle className="h-6 w-6" />,
      color: "green", 
      loading
    },
    {
      title: "Occupées",
      value: occupied,
      icon: <XCircle className="h-6 w-6" />,
      color: "orange",
      loading
    },
    {
      title: "Maintenance", 
      value: maintenance,
      icon: <Settings className="h-6 w-6" />,
      color: "red",
      loading
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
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

RoomStats.displayName = 'RoomStats';

export default RoomStats;
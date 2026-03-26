// components/hotel/RoomManagement/RoomTypeManagement/components/RoomTypeStats.jsx
import { memo } from 'react';
import { Layers, Home, TrendingUp, Users } from 'lucide-react';
import StatCard from '../../../../../components/common/UI/StatCard';

const RoomTypeStats = memo(({ stats, loading=false }) => {
    const { totalTypes,totalRooms,  avgPrice, maxCapacity } = stats;
    // 🔥 Configuration des cartes de statistiques
  const statCards = [
    {
      title: 'Types de Chambres',
      value:totalTypes,
      icon: <Layers className="h-6 w-6" />,
      color: "blue", 
      loading
    },
    {
      title: 'Chambres Totales',
      value:totalRooms,
      icon: <Home className="h-6 w-6" />,
      color: "green", 
      loading
    },
    {
      title: 'Prix Moyen',
      value:`${avgPrice} MAD`,
      icon: <TrendingUp className="h-6 w-6" />,
      color: "orange", 
      loading
    },
    {
      title: 'Capacité Max',
      value:`${maxCapacity} pers.`,
      icon: <Users className="h-6 w-6" />,
      color: "red", 
      loading
    },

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

RoomTypeStats.displayName = 'RoomTypeStats';

export default RoomTypeStats;
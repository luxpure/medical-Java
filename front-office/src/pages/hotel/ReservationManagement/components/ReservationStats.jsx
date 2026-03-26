import React from 'react';
import { TrendingUp, Check, Clock, CircleCheck, Loader } from 'lucide-react';
import StatCard from '../../../../components/common/UI/StatCard';

const ReservationStats = ({ stats, loading}) => {
  const { totalReservations, confirmed, pending,checkIn} = stats;

  const statCards = [
    {
      title: "Total réservations",
      value: totalReservations,
      icon: <TrendingUp className="h-6 w-6" />,
      color: "blue",
      loading
    },
    {
      title: "En attente",
      value: pending,
      icon: <Clock className="h-6 w-6" />,
      color: "yellow",
      loading
    },
    {
      title: "Confirmées",
      value: confirmed,
      icon: <Check className="h-6 w-6" />,
      color: "green",
      loading
    },
     {
      title: "Check-in",
      value: checkIn,
      icon: <CircleCheck className="h-6 w-6" />,
      color: "purple",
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
};

export default ReservationStats;
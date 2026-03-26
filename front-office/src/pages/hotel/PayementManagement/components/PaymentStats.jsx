// components/PaymentStats.jsx
import React, { memo } from 'react';
import { DollarSign, CheckCircle, Clock, XCircle, RotateCcw } from 'lucide-react';
import StatCard from '../../../../components/common/UI/StatCard';

const PaymentStats = memo(({ stats, formatMontant, loading = false }) => {
  const statCards = [
    {
      title: "Total paiements",
      value: stats.total,
      subtitle: formatMontant(stats.totalMontant),
      icon: <DollarSign className="h-6 w-6" />,
      color: "blue",
      loading
    },
    {
      title: "Réussis",
      value: stats.reussi,
      icon: <CheckCircle className="h-6 w-6" />,
      color: "green",
      loading
    },
    {
      title: "En attente",
      value: stats.enAttente,
      icon: <Clock className="h-6 w-6" />,
      color: "yellow",
      loading
    },
    {
      title: "Échoués",
      value: stats.echoue,
      icon: <XCircle className="h-6 w-6" />,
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
          subtitle={card.subtitle}
          icon={card.icon}
          color={card.color}
          loading={card.loading}
        />
      ))}
    </div>
  );
});

PaymentStats.displayName = 'PaymentStats';

export default PaymentStats;
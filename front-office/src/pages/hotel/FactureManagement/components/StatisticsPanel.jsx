import { memo } from 'react';
import { FileText, CheckCircle, XCircle } from "lucide-react";
import StatCard from '../../../../components/common/UI/StatCard';


const StatisticsPanel = memo(({ summaryData, loading=false }) => {
  const total_factures = summaryData?.data?.stats?.total_factures;
  const factures_payees= summaryData?.data?.stats?.factures_payees?.nombre;
  const factures_impayees=summaryData?.data?.stats?.factures_impayees?.nombre;
    // 🔥 Configuration des cartes de statistiques
  const statCards = [
    {
      title: 'Total Factures',
      value:total_factures,
      icon: <FileText className="h-6 w-6" />,
      color: "blue", 
      loading
    },
    {
      title: 'Factures Payées',
      value:factures_payees,
      icon: <CheckCircle className="h-6 w-6" />,
      color: "green", 
      loading
    },
    {
      title: 'Factures Impayées',
      value:factures_impayees,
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
          icon={card.icon}
          color={card.color}
          loading={card.loading}
        />
      ))}
    </div>
  );
});
StatisticsPanel.displayName = 'StatisticsPanel';

export default StatisticsPanel;
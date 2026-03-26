import React from 'react';
import { 
  TrendingUp, 
  FileText, 
  DollarSign, 
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';

/**
 * Composant pour afficher les cartes de statistiques
 */
const StatisticsCards = ({ statistics, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!statistics) return null;

  const cards = [
    {
      title: 'Total Factures',
      value: statistics.total_factures || 0,
      icon: FileText,
      color: 'blue',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      title: 'Montant Total',
      value: `${(statistics.montant_total || 0).toLocaleString('fr-MA')} MAD`,
      icon: DollarSign,
      color: 'green',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      title: 'Factures Payées',
      value: statistics.factures_payees?.nombre || 0,
      subtitle: `${(statistics.factures_payees?.montant || 0).toLocaleString('fr-MA')} MAD`,
      icon: CheckCircle,
      color: 'emerald',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      title: 'Factures Impayées',
      value: statistics.factures_impayees?.nombre || 0,
      subtitle: `${(statistics.factures_impayees?.montant || 0).toLocaleString('fr-MA')} MAD`,
      icon: AlertCircle,
      color: 'orange',
      bgColor: 'bg-orange-50',
      iconColor: 'text-orange-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 p-6"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-2">
                {card.title}
              </p>
              <p className="text-2xl font-bold text-gray-900 mb-1">
                {card.value}
              </p>
              {card.subtitle && (
                <p className="text-sm text-gray-500">
                  {card.subtitle}
                </p>
              )}
            </div>
            <div className={`${card.bgColor} p-3 rounded-lg`}>
              <card.icon className={`w-6 h-6 ${card.iconColor}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatisticsCards;

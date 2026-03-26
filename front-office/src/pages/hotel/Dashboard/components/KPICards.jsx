import React, { useMemo } from 'react';
import { 
  Users, 
  DollarSign, 
  Calendar, 
  Bed, 
  TrendingUp, 
  BarChart3, 
  Clock, 
  Star,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

// Composant de carte KPI individuel
const KPICard = React.memo(({ 
  title, 
  value, 
  change, 
  trend, 
  icon: Icon, 
  formatValue = (val) => val,
  iconBgColor = 'bg-blue-100',
  iconColor = 'text-blue-600',
  isSecondary = false
}) => {
  const isPositive = trend === 'up';
  
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className={`font-bold text-gray-900 ${isSecondary ? 'text-2xl' : 'text-3xl'}`}>
            {formatValue(value)}
          </p>
        </div>
        <div className={`p-3 ${iconBgColor} rounded-full`}>
          <Icon className={`${isSecondary ? 'h-5 w-5' : 'h-6 w-6'} ${iconColor}`} />
        </div>
      </div>
      <div className="flex items-center mt-2">
        {change !== undefined && change !== 0 && (
          <>
            {trend === 'up' ? (
              <ArrowUpRight className="h-4 w-4 text-green-500" />
            ) : (
              <ArrowDownRight className="h-4 w-4 text-red-500" />
            )}
            <span className={`text-sm ml-1 ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? '+' : ''}{change}% vs période précédente
            </span>
          </>
        )}
      </div>
    </div>
  );
});

// Composant de chargement
const LoadingSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    {[...Array(8)].map((_, index) => (
      <div key={index} className="bg-white p-6 rounded-lg shadow-md animate-pulse">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-24"></div>
            <div className="h-8 bg-gray-200 rounded w-16"></div>
          </div>
          <div className="p-3 bg-gray-200 rounded-full">
            <div className="h-6 w-6 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Données par défaut pour éviter les erreurs
const defaultKPIData = {
  occupationRate: { value: 0, change: 0, trend: 'down' },
  monthlyRevenue: { value: 0, change: 0, trend: 'down' },
  totalReservations: { value: 0, change: 0, trend: 'down' },
  availableRooms: { value: 0, total: 0, change: 0, trend: 'down' },
  averageRate: { value: 0, change: 0, trend: 'down' },
  revpar: { value: 0, change: 0, trend: 'down' },
  cancellationRate: { value: 0, change: 0, trend: 'down' },
  customerSatisfaction: { value: 0, change: 0, trend: 'down' }
};

// Composant principal des cartes KPI
const KPICards = ({ kpiData, loading }) => {
  const formatCurrency = useMemo(() => (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0
    }).format(amount);
  }, []);

  // Utiliser les données par défaut si kpiData est vide ou undefined
  const safeKpiData = useMemo(() => {
    return kpiData && Object.keys(kpiData).length > 0 ? kpiData : defaultKPIData;
  }, [kpiData]);
  // KPIs principaux - TOUJOURS définis, même avec des données vides
  const mainKPIs = useMemo(() => [
    {
      title: "Taux d'occupation",
      value: safeKpiData.occupationRate?.value || 0,
      change: safeKpiData.occupationRate?.change || 0,
      trend: safeKpiData.occupationRate?.trend || 'down',
      icon: Users,
      formatValue: (val) => `${val}%`,
      iconBgColor: 'bg-blue-100',
      iconColor: 'text-blue-600'
    },
    {
      title: "Revenus",
      value: safeKpiData.monthlyRevenue?.value || 0,
      change: safeKpiData.monthlyRevenue?.change || 0,
      trend: safeKpiData.monthlyRevenue?.trend || 'down',
      icon: DollarSign,
      formatValue: formatCurrency,
      iconBgColor: 'bg-green-100',
      iconColor: 'text-green-600'
    },
    {
      title: "Réservations",
      value: safeKpiData.totalReservations?.value || 0,
      change: safeKpiData.totalReservations?.change || 0,
      trend: safeKpiData.totalReservations?.trend || 'down',
      icon: Calendar,
      formatValue: (val) => val.toLocaleString('fr-FR'),
      iconBgColor: 'bg-purple-100',
      iconColor: 'text-purple-600'
    },
    {
      title: "Chambres disponibles",
      value: safeKpiData.availableRooms?.value || 0,
      change: safeKpiData.availableRooms?.change || 0,
      trend: safeKpiData.availableRooms?.trend || 'down',
      icon: Bed,
      formatValue: (val) => `${val}/${safeKpiData.availableRooms?.total || 0}`,
      iconBgColor: 'bg-orange-100',
      iconColor: 'text-orange-600'
    }
  ], [safeKpiData, formatCurrency]);

  // KPIs secondaires - TOUJOURS définis, même avec des données vides
  const secondaryKPIs = useMemo(() => [
    {
      title: "Tarif moyen (ADR)",
      value: safeKpiData.averageRate?.value || 0,
      change: safeKpiData.averageRate?.change || 0,
      trend: safeKpiData.averageRate?.trend || 'down',
      icon: TrendingUp,
      formatValue: formatCurrency,
      iconBgColor: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
      isSecondary: true
    },
    {
      title: "RevPAR",
      value: safeKpiData.revpar?.value || 0,
      change: safeKpiData.revpar?.change || 0,
      trend: safeKpiData.revpar?.trend || 'down',
      icon: BarChart3,
      formatValue: formatCurrency,
      iconBgColor: 'bg-teal-100',
      iconColor: 'text-teal-600',
      isSecondary: true
    },
    {
      title: "Taux d'annulation",
      value: safeKpiData.cancellationRate?.value || 0,
      change: safeKpiData.cancellationRate?.change || 0,
      trend: safeKpiData.cancellationRate?.trend || 'down',
      icon: Clock,
      formatValue: (val) => `${val}%`,
      iconBgColor: 'bg-red-100',
      iconColor: 'text-red-600',
      isSecondary: true
    },
    {
      title: "Satisfaction client",
      value: safeKpiData.customerSatisfaction?.value || 0,
      change: safeKpiData.customerSatisfaction?.change || 0,
      trend: safeKpiData.customerSatisfaction?.trend || 'down',
      icon: Star,
      formatValue: (val) => `${val}/5`,
      iconBgColor: 'bg-yellow-100',
      iconColor: 'text-yellow-600',
      isSecondary: true
    }
  ], [safeKpiData, formatCurrency]);

  // Afficher le skeleton de chargement
  if (loading) {
    return <LoadingSkeleton />;
  }

  // Afficher les KPIs avec les données
  return (
    <>
      {/* KPIs principaux */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {mainKPIs.map((kpi, index) => (
          <KPICard key={`main-${index}`} {...kpi} />
        ))}
      </div>

      {/* KPIs secondaires */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {secondaryKPIs.map((kpi, index) => (
          <KPICard key={`secondary-${index}`} {...kpi} />
        ))}
      </div>
    </>
  );
};

export default React.memo(KPICards);
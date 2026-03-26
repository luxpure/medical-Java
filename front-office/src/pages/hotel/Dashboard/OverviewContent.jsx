import React from 'react';
import HeaderControls from './components/HeaderControls';
import KPICards from './components/KPICards';
import DashboardCharts from './components/DashboardCharts';
import RecentReservations from './components/RecentReservations'; 
import NotificationsPanel from '../NotificationManagement/components/NotificationsPanel'; 
import QuickAccessFooter from './components/QuickAccessFooter'; 
import { useKPIData } from './hooks/useKPIData';
import { useChartData } from './hooks/useChartData';
import { useRecentActivity } from './hooks/useRecentActivity';

const OverviewContent = () => {
  const [selectedPeriod, setSelectedPeriod] = React.useState('mois');
  const [dateRange, setDateRange] = React.useState(null);
  
  const { kpiData, loading: kpiLoading, refreshing, refreshData } = useKPIData(selectedPeriod, dateRange);
  const { chartData, loading: chartLoading } = useChartData(selectedPeriod, dateRange);
  const { recentReservations, loading: activityLoading } = useRecentActivity(5);

  const handlePeriodChange = (period, range = null) => {
    setSelectedPeriod(period);
    setDateRange(range);
  };

  return (
    <div className="space-y-6">
      {/* Contrôles avec période et rafraîchissement */}
        <HeaderControls 
          onRefresh={refreshData} 
          refreshing={refreshing}
          onPeriodChange={handlePeriodChange}
        />

        {/* Cartes de KPIs */}
        <KPICards kpiData={kpiData} loading={kpiLoading} />

        {/* Graphiques */}
        <DashboardCharts 
          chartData={chartData} 
          loading={chartLoading}
        />
        
         {/* Activité récente */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentReservations 
            data={recentReservations} 
            loading={activityLoading}
          />
            <NotificationsPanel /> 
        </div>
        <QuickAccessFooter />
    </div>
  );
};

export default OverviewContent;
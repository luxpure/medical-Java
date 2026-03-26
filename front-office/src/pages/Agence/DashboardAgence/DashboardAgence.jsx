import React, { useState } from 'react';
import { HeaderFilters,AlertesWidget, CreditWidget, EcheancesPaiement, ReservationsChart, StatsGrid, TopHotelsWidget } from './components/index';
import { useDashboardData } from './hooks/useDashboardData';
import { useNotifications } from './hooks/useNotifications';

const DashboardAgence = () => {
  const { data: dashboardData, loading, error } = useDashboardData();
  const { notifications, unreadCount } = useNotifications();
  const [currentDate] = useState(new Date());

  if (loading) return <div>Chargement...</div>;
  if (error) return <div>Erreur lors du chargement des données</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        <HeaderFilters />
        <StatsGrid kpis={dashboardData.kpis} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2">
            <ReservationsChart data={dashboardData.caEvolution} />
          </div>
          <div>
            <CreditWidget
              credit={dashboardData.kpis.creditDisponible}
              limite={dashboardData.kpis.creditLimite}
              pourcentage={dashboardData.kpis.creditPourcentage}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <TopHotelsWidget hotels={dashboardData.topHotels} />
          <AlertesWidget alertes={dashboardData.alertes} />
        </div>

        <div className="grid grid-cols-1 gap-6">
          <EcheancesPaiement echeances={dashboardData.prochainesEcheances} />
        </div>
      </main>
    </div>
  );
};

export default DashboardAgence;

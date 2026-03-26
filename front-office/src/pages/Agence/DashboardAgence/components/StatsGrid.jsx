// Stats Grid Component
import KPICard from "./KPICard";
import { Calendar,DollarSign ,TrendingUp,AlertTriangle} from "lucide-react";

const StatsGrid = ({ kpis }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <KPICard
        title="Réservations aujourd'hui"
        value={kpis.reservationsAujourdhui}
        icon={Calendar}
        iconColor="bg-blue-500"
      />
      <KPICard
        title="CA du mois"
        value={kpis.caMois}
        evolution={kpis.caEvolution}
        icon={DollarSign}
        iconColor="bg-green-500"
        format="currency"
      />
      <KPICard
        title="Commissions"
        value={kpis.commissionsMois}
        evolution={kpis.commissionsEvolution}
        icon={TrendingUp}
        iconColor="bg-purple-500"
        format="currency"
      />
      <KPICard
        title="Taux annulation"
        value={kpis.tauxAnnulation}
        evolution={kpis.tauxEvolution}
        icon={AlertTriangle}
        iconColor="bg-orange-500"
        format="percentage"
      />
    </div>
  );
};
export default StatsGrid;
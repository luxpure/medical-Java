// components/ServiceStatistics.jsx

import { TrendingUp, DollarSign, Calendar, Users } from "lucide-react";

const ServiceStatistics = ({ statistics, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {[...Array(4)].map((_, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
            <div className="h-8 bg-gray-200 rounded w-3/4" />
          </div>
        ))}
      </div>
    );
  }

  if (!statistics) return null;

  const stats = [
    {
      label: "Total réservations",
      value: statistics.total_bookings || 0,
      icon: Calendar,
      color: "blue",
    },
    {
      label: "Confirmées",
      value: statistics.by_status?.confirmed || 0,
      icon: TrendingUp,
      color: "green",
    },
    {
      label: "Revenu total",
      value: `${(statistics.revenue?.total || 0).toFixed(2)} MAD`,
      icon: DollarSign,
      color: "purple",
    },
    {
      label: "Prix moyen",
      value: `${(statistics.average_price || 0).toFixed(2)} MAD`,
      icon: Users,
      color: "orange",
    },
  ];

  const colorClasses = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    purple: "bg-purple-100 text-purple-600",
    orange: "bg-orange-100 text-orange-600",
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={index}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">{stat.label}</span>
              <div className={`p-2 rounded-lg ${colorClasses[stat.color]}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
          </div>
        );
      })}
    </div>
  );
};

export default ServiceStatistics;
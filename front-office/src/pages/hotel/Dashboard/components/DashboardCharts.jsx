import React from 'react';
import OccupationRevenueChart from './charts/OccupationRevenueChart';
import BookingChannelChart from './charts/BookingChannelChart';
import RoomTypeChart from './charts/RoomTypeChart';

const DashboardCharts = ({ chartData, loading }) => {
  const { occupationData, channelData, roomTypeData } = chartData;

  return (
    <div className="space-y-6">
      {/* Première ligne - 2 graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Évolution occupation et revenus */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Évolution Occupation & Revenus
          </h3>
          <OccupationRevenueChart 
            data={occupationData} 
            loading={loading}
          />
        </div>

        {/* Répartition par canal */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Répartition par Canal de Réservation
          </h3>
          <BookingChannelChart 
            data={channelData} 
            loading={loading}
          />
        </div>
      </div>

      {/* Deuxième ligne - Performance par type de chambre */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Performance par Type de Chambre
        </h3>
        <RoomTypeChart 
          data={roomTypeData} 
          loading={loading}
        />
      </div>
    </div>
  );
};

export default React.memo(DashboardCharts);
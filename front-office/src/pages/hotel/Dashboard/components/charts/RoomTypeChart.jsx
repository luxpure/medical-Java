import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { formatCurrency } from '../../../../../utils/helpers/formatters';

const RoomTypeChart = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
        <div className="h-64 bg-gray-200 rounded"></div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Aucune donnée disponible
      </div>
    );
  }


  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={data}
        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis 
          dataKey="type" 
          angle={-45}
          textAnchor="end"
          height={80}
          tick={{ fontSize: 12 }}
        />
        <YAxis 
          yAxisId="left"
          tick={{ fontSize: 12 }}
        />
        <YAxis 
          yAxisId="right"
          orientation="right"
          tick={{ fontSize: 12 }}
          tickFormatter={(value) => formatCurrency(value, 0)}
        />
        <Tooltip 
          formatter={(value, name) => {
            if (name === 'revenue') {
              return [formatCurrency(value), 'Revenus'];
            } else if (name === 'occupied') {
              return [`${value} chambres`, 'Occupées'];
            } else if (name === 'available') {
              return [`${value} chambres`, 'Disponibles'];
            }
            return [value, name];
          }}
          labelFormatter={(label) => `Type: ${label}`}
        />
        <Legend 
          formatter={(value) => {
            if (value === 'revenue') return 'Revenus';
            if (value === 'occupied') return 'Occupées';
            if (value === 'available') return 'Disponibles';
            return value;
          }}
        />
        <Bar 
        yAxisId="left"
        dataKey="occupied" 
        stackId="a" 
        fill="#3B82F6" 
        name="occupied"
        radius={[2, 2, 0, 0]}
        />
        <Bar 
        yAxisId="left"
        dataKey="available" 
        stackId="a" 
        fill="#E5E7EB" 
        name="available"
        radius={[2, 2, 0, 0]}
        />
        <Bar 
        yAxisId="right"
        dataKey="revenue" 
        fill="#10B981" 
        name="revenue"
        radius={[2, 2, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default React.memo(RoomTypeChart);
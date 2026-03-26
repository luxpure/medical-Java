import React from 'react';
import {
  LineChart,
  Line,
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

const OccupationRevenueChart = ({ data, loading }) => {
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
      <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis 
          dataKey="date" 
          tick={{ fontSize: 12 }}
        />
        <YAxis 
          yAxisId="left"
          tick={{ fontSize: 12 }}
          tickFormatter={(value) => `${value} %`}
        />
        <YAxis 
          yAxisId="right" 
          orientation="right"
          tick={{ fontSize: 12 }}
          tickFormatter={(value) => formatCurrency(value, 0)}
        />
        <Tooltip 
          formatter={(value, name) => {
            // Corriger l'affichage des noms dans le tooltip
            if (name === 'taux') {
              return [`${value} %`, 'Taux d\'occupation'];
            } else if (name === 'revenus') {
              return [formatCurrency(value), 'Revenus'];
            }
            return [value, name];
          }}
          labelFormatter={(label) => `Date: ${label}`}
        />
        <Legend />
        <Bar 
          yAxisId="right" 
          dataKey="revenus" 
          fill="#10B981" 
          name="Revenus" 
          radius={[2, 2, 0, 0]}
        />
        <Line 
          yAxisId="left" 
          type="monotone" 
          dataKey="taux" 
          stroke="#3B82F6" 
          strokeWidth={3} 
          name="Taux d'occupation"
          dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
          activeDot={{ r: 6, fill: '#1D4ED8' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default React.memo(OccupationRevenueChart);
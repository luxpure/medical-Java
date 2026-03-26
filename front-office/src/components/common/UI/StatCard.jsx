// components/common/UI/StatCard.jsx (using in componeten reservation er chambres )
import React from 'react';
import { Loader } from 'lucide-react';

const StatCard = ({ 
  title, 
  value, 
  icon, 
  color = 'blue',
  loading = false,
  formatValue 
}) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    purple: 'bg-purple-50 text-purple-700',
    red: 'bg-red-50 text-red-700'
  };

  const displayValue = formatValue ? formatValue(value) : value;

  return (
    <div className={`p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between ${colorClasses[color]}`}>
      <div>
        <p className="text-sm font-medium opacity-80">{title}</p>
        {loading ? (
          <Loader className="h-6 w-6 animate-spin mt-2" />
        ) : (
          <p className="text-2xl font-bold mt-1">{displayValue}</p>
        )}
      </div>
      <div className="p-3 rounded-xl bg-white bg-opacity-50">
        {icon}
      </div>
    </div>
  );
};

export default StatCard;
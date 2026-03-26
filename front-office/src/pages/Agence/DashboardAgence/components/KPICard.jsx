import {formatters} from '../../../../utils/helpers/formatters';
import { TrendingUp,TrendingDown } from 'lucide-react';

const KPICard = ({ title, value, evolution, icon: Icon, iconColor, suffix = '', format = 'number' }) => {
  const isPositive = evolution >= 0;
  const formattedValue = format === 'currency' 
    ? formatters.currency(value)
    : format === 'percentage'
    ? formatters.percentage(value)
    : formatters.number(value) + (suffix ? ` ${suffix}` : '');
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mb-2">{formattedValue}</p>
          {evolution !== undefined && (
            <div className={`flex items-center text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              <span className="font-medium">{Math.abs(evolution)}%</span>
              <span className="text-gray-500 ml-1">vs mois dernier</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${iconColor}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
};
export default KPICard;
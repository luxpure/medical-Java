// CA Evolution Chart Component
import { formatters } from '../../../../utils/helpers/formatters';
import { TrendingUp} from 'lucide-react';

const ReservationsChart = ({ data }) => {
  const maxCa = Math.max(...data.map(d => d.ca));
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Évolution CA (6 derniers mois)</h3>
        <div className="flex items-center text-sm text-green-600">
          <TrendingUp className="w-4 h-4 mr-1" />
          <span className="font-medium">+15.2%</span>
        </div>
      </div>
      
      <div className="flex items-end justify-between h-64 space-x-4">
        {data.map((item, index) => {
          const height = (item.ca / maxCa) * 100;
          return (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div className="w-full flex items-end justify-center mb-2" style={{ height: '200px' }}>
                <div 
                  className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg hover:from-blue-600 hover:to-blue-500 transition-all cursor-pointer relative group"
                  style={{ height: `${height}%` }}
                >
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {formatters.currency(item.ca)}
                  </div>
                </div>
              </div>
              <span className="text-xs text-gray-600 font-medium">{item.mois}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export  default ReservationsChart;
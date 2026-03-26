// Top Hotels Widget
import { formatters } from '../../../../utils/helpers/formatters';
import { Hotel } from "lucide-react";
const TopHotelsWidget = ({ hotels }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Top 5 Hôtels réservés</h3>
        <Hotel className="w-5 h-5 text-gray-400" />
      </div>
      
      <div className="space-y-4">
        {hotels.map((hotel, index) => (
          <div key={hotel.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex items-center flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white mr-3 ${
                index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-orange-400' : 'bg-gray-300'
              }`}>
                {index + 1}
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">{hotel.nom}</p>
                <p className="text-sm text-gray-500">{hotel.ville}</p>
              </div>
            </div>
            
            <div className="text-right ml-4">
              <p className="font-semibold text-gray-900">{hotel.reservations} résa</p>
              <p className="text-sm text-gray-500">{formatters.currency(hotel.ca)}</p>
            </div>
            
            <div className="flex items-center ml-4">
              <span className="text-yellow-500 text-sm font-medium">★ {hotel.note}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export  default TopHotelsWidget;
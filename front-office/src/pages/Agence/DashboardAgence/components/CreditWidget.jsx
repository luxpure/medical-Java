// Credit Widget Component
import { formatters } from '../../../../utils/helpers/formatters';
import { CreditCard,AlertTriangle } from "lucide-react";

const CreditWidget = ({ credit, limite, pourcentage }) => {
  const isLow = pourcentage < 20;
  
  return (
    <div className={`bg-white rounded-lg shadow-sm border ${isLow ? 'border-red-300' : 'border-gray-200'} p-6`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Crédit disponible</h3>
        <CreditCard className={`w-5 h-5 ${isLow ? 'text-red-500' : 'text-gray-400'}`} />
      </div>
      
      <div className="mb-4">
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-3xl font-bold text-gray-900">{formatters.currency(credit)}</span>
          <span className="text-sm text-gray-500">sur {formatters.currency(limite)}</span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div 
            className={`h-2.5 rounded-full ${isLow ? 'bg-red-500' : 'bg-green-500'}`}
            style={{ width: `${pourcentage}%` }}
          ></div>
        </div>
      </div>
      
      {isLow && (
        <div className="flex items-center p-3 bg-red-50 rounded-lg">
          <AlertTriangle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0" />
          <p className="text-sm text-red-700">Crédit faible - Rechargez pour continuer</p>
        </div>
      )}
      
      <button className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
        Recharger le crédit
      </button>
    </div>
  );
};
export default CreditWidget;
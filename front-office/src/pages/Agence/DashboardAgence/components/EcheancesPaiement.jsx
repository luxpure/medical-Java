// Echéances Paiement Widget
import { formatters } from '../../../../utils/helpers/formatters';
import { Calendar } from "lucide-react";

const EcheancesPaiement = ({ echeances }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Réservations à venir (7 jours)</h3>
        <Calendar className="w-5 h-5 text-gray-400" />
      </div>
      
      <div className="space-y-3">
        {echeances.map((echeance) => (
          <div key={echeance.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="flex items-center flex-1">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex flex-col items-center justify-center mr-3">
                <span className="text-xs text-blue-600 font-medium">
                  {new Date(echeance.checkIn).getDate()}
                </span>
                <span className="text-xs text-blue-600">
                  {new Date(echeance.checkIn).toLocaleDateString('fr-FR', { month: 'short' })}
                </span>
              </div>
              
              <div className="flex-1">
                <p className="font-medium text-gray-900 text-sm">{echeance.client}</p>
                <p className="text-xs text-gray-500">{echeance.hotel}</p>
              </div>
            </div>
            
            <div className="text-right">
              <p className="font-semibold text-gray-900 text-sm">{formatters.currency(echeance.montant)}</p>
            </div>
          </div>
        ))}
      </div>
      
      <button className="w-full mt-4 text-blue-600 hover:text-blue-700 font-medium text-sm py-2 transition-colors">
        Voir toutes les réservations →
      </button>
    </div>
  );
};
export default EcheancesPaiement;
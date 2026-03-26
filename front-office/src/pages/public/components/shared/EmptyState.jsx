import React from 'react';
import { Search, MapPin, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

const EmptyState = ({ searchParams }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
      <div className="max-w-md mx-auto">
        <div className="text-6xl mb-6">🔍</div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Aucun hôtel trouvé
        </h2>
        
        <p className="text-gray-600 mb-8">
          Nous n'avons pas trouvé d'hôtels correspondant à vos critères de recherche.
        </p>

        {/* Détails de la recherche */}
        <div className="bg-gray-50 rounded-xl p-6 mb-8">
          <h3 className="font-semibold text-gray-900 mb-4">Votre recherche :</h3>
          <div className="space-y-3 text-sm text-gray-700">
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span>{searchParams.destination}</span>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span>
                {formatDate(searchParams.checkIn)} - {formatDate(searchParams.checkOut)}
              </span>
            </div>
          </div>
        </div>

        {/* Suggestions */}
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900">Suggestions :</h4>
          <ul className="text-sm text-gray-600 space-y-2 text-left">
            <li>• Élargissez vos dates de séjour</li>
            <li>• Vérifiez l'orthographe de la destination</li>
            <li>• Réduisez le nombre de filtres appliqués</li>
            <li>• Essayez une ville voisine</li>
          </ul>
        </div>

        <div className="mt-8 flex gap-4 justify-center">
          <Link
            to="/"
            className="bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-600 transition-colors"
          >
            🔍 Nouvelle recherche
          </Link>
          <button
            onClick={() => window.history.back()}
            className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:border-gray-400 transition-colors"
          >
            ← Retour
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmptyState;
import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, Phone, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency } from '../../../../utils/helpers/formatters';

const RecentReservations = ({ data, loading }) => {
  // Fonction pour obtenir la couleur du statut
  const getStatusColor = (statut) => {
    const colors = {
      'confirmée': 'bg-blue-100 text-blue-800',
      'check-in': 'bg-green-100 text-green-800',
      'check-out': 'bg-gray-100 text-gray-800',
      'annulée': 'bg-red-100 text-red-800',
      'en_attente': 'bg-yellow-100 text-yellow-800'
    };
    return colors[statut] || 'bg-gray-100 text-gray-800';
  };
  // Fonction pour formater le statut
  const formatStatus = (statut) => {
    const statusMap = {
      'confirmée': 'Confirmée',
      'check-in': 'Check-in',
      'check-out': 'Check-out', 
      'annulée': 'Annulée',
      'en_attente': 'En attente'
    };
    return statusMap[statut] || statut;
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-16"></div>
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 animate-pulse">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-3 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
                <div className="h-6 bg-gray-200 rounded w-20"></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Réservations Récentes</h3>
          <Link to="/hotel/reservations" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            Voir tout →
          </Link>
        </div>
        <div className="text-center py-8 text-gray-500">
          <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Aucune réservation récente</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Réservations Récentes</h3>
        <Link to="/hotel/reservations" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
          Voir tout →
        </Link>
      </div>
      <div className="space-y-4">
        {data.map((reservation) => (
          <div 
            key={reservation.id} 
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{reservation.client.nom}</p>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Phone className="h-3 w-3" />
                    <span>{reservation.client.telephone}</span>
                  </div>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(reservation.statut)}`}>
                {formatStatus(reservation.statut)}
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span>
                  <span className="font-medium">Chambre:</span> {reservation.chambre} 
                  {reservation.type && ` (${reservation.type})`}
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span>
                  <span className="font-medium">Séjour:</span> {format(new Date(reservation.date_debut), 'dd/MM', { locale: fr })} - {format(new Date(reservation.date_fin), 'dd/MM', { locale: fr })}
                </span>
              </div>
              
              {reservation.canal && (
                <div>
                  <span className="font-medium">Canal:</span> {reservation.canal}
                </div>
              )}
              
              <div>
                <span className="font-medium">Montant:</span>{' '}
                <span className="font-semibold text-green-600">
                  {formatCurrency(reservation.montant_total || 0)}
                </span>
              </div>
            </div>
            
            {reservation.date_creation && (
              <div className="mt-2 text-xs text-gray-500">
                Créée le {format(new Date(reservation.date_creation), 'dd/MM/yyyy à HH:mm', { locale: fr })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default React.memo(RecentReservations);
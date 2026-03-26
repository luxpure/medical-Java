// components/ReservationsList.jsx

import { Package } from "lucide-react";
import ReservationCard from "./ReservationCard";

const ReservationsList = ({ 
  reservations, 
  loading,
  onViewDetails,
  //onAssignStaff,
  onConfirm,
  onStart,
  onCancel,
  onComplete,
  onPayment,
  onFactureALaChambre,
  onClose
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 animate-pulse">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-1/4" />
              </div>
              <div className="h-6 w-20 bg-gray-200 rounded-full" />
            </div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-full" />
              <div className="h-4 bg-gray-200 rounded w-2/3" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!reservations || reservations.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Package className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Aucune réservation
        </h3>
        <p className="text-gray-600">
          Aucune réservation de service n'a été trouvée.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {reservations.map((reservation) => (
        <ReservationCard
          key={reservation.reservation_service_id}
          reservation={reservation}
          onViewDetails={onViewDetails}
          //onAssignStaff={onAssignStaff} 
          onConfirm={onConfirm}
          onStart={onStart}
          onCancel={onCancel}
          onPayment={onPayment}
          onFactureALaChambre={onFactureALaChambre}
          onComplete={onComplete}
          onClose={onClose}
        />
      ))}
    </div>
  );
};

export default ReservationsList;
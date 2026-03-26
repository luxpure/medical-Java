// components/AvailableSlotsModal.jsx

import { useState } from "react";
import { X, Clock, Calendar, Users, AlertCircle, Loader } from "lucide-react";

const AvailableSlotsModal = ({ 
  isOpen, 
  onClose, 
  service, 
  selectedDate,
  onDateChange,
  slots = [],
  loading,
  onSelectSlot 
}) => {
  const [selectedSlot, setSelectedSlot] = useState(null);

  const getLocalDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayStr = getLocalDateString(new Date());

  if (!isOpen || !service) return null;

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
  };

  const handleConfirm = () => {
    if (selectedSlot) {
      onSelectSlot(selectedSlot);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Créneaux disponibles</h2>
            <p className="text-sm text-gray-600 mt-1">{service.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-all"
          >
            <X className="h-6 w-6 text-gray-600" />
          </button>
        </div>

        {/* Sélection de date */}
        <div className="p-6 border-b border-gray-200 bg-gray-50">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="inline h-4 w-4 mr-1" />
            Sélectionnez une date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            min={todayStr}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Liste des créneaux */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader className="h-12 w-12 text-blue-600 animate-spin mb-4" />
              <p className="text-gray-600">Chargement des créneaux...</p>
            </div>
          ) : slots.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Aucun créneau disponible
              </h3>
              <p className="text-gray-600 text-center">
                Aucun créneau n'est disponible pour cette date.
                <br />
                Veuillez sélectionner une autre date.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {slots.map((slot, index) => {
                const isSelected = selectedSlot?.time_slot === slot.time_slot;
                const isAvailable = slot.available > 0 && !slot.is_blocked;

                return (
                  <button
                    key={index}
                    onClick={() => isAvailable && handleSlotSelect(slot)}
                    disabled={!isAvailable}
                    className={`
                      p-4 rounded-lg border-2 transition-all text-left
                      ${isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : isAvailable
                          ? 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                          : 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-50'
                      }
                    `}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Clock className={`h-4 w-4 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`} />
                      {isSelected && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full" />
                      )}
                    </div>
                    <div className={`font-semibold mb-1 ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
                      {slot.time}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <Users className="h-3 w-3" />
                      <span>{slot.available}/{slot.capacity}</span>
                    </div>
                    <div className="text-xs font-medium text-blue-600 mt-1">
                      {slot.price} MAD
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {slots.length > 0 && !loading && (
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-medium"
              >
                Annuler
              </button>
              <button
                onClick={handleConfirm}
                disabled={!selectedSlot}
                className={`
                  flex-1 px-6 py-3 rounded-lg transition-all font-medium
                  ${selectedSlot
                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }
                `}
              >
                Continuer avec {selectedSlot?.time || '...'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AvailableSlotsModal;